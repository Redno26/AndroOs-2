#!/bin/bash
set -euo pipefail
REPO="$(cd "$(dirname "$0")" && pwd)"
W=/tmp/androos-build
cleanup() {
  for m in proc sys dev/pts dev; do umount -lf "$W/chroot/$m" 2>/dev/null || true; done
}
trap cleanup EXIT INT TERM
rm -rf "$W"; mkdir -p "$W" "$REPO/salida"; cd "$W"

lb config --mode debian --distribution bookworm --architectures amd64 \
  --binary-images iso-hybrid --bootloaders "syslinux,grub-efi" \
  --archive-areas "main contrib non-free-firmware" \
  --apt-recommends false --debian-installer none \
  --iso-volume AndroOS --iso-application AndroOS --iso-publisher AndroOS \
  --bootappend-live "boot=live"

cat > config/package-lists/androos.list.chroot <<P
dbus-user-session procps plymouth fonts-inter live-boot systemd-sysv dbus libpam-systemd sudo
xserver-xorg xserver-xorg-legacy xinit x11-xserver-utils openbox libgl1-mesa-dri
chromium python3 curl ca-certificates gpg alsa-utils network-manager
fonts-dejavu-core fonts-noto-color-emoji
firmware-linux-free firmware-iwlwifi firmware-realtek
P

mkdir -p config/includes.chroot config/includes.binary config/hooks/normal
cp "$REPO/boot/splash.png" config/includes.binary/
cp -a "$REPO/overlay/." config/includes.chroot/

cat > config/hooks/normal/0100-androos.hook.chroot <<'H'
#!/bin/sh
set -e
useradd -m -s /bin/bash -G audio,video,input,netdev,sudo androos
echo 'androos:androos' | chpasswd
printf 'allowed_users=anybody\nneeds_root_rights=yes\n' > /etc/X11/Xwrapper.config
chmod +x /usr/local/bin/androos-*
systemctl enable androos-api.service androos-kiosk.service NetworkManager.service
systemctl mask getty@tty1.service
echo androos > /etc/hostname
echo '127.0.1.1 androos' >> /etc/hosts
sed -i 's/^PRETTY_NAME=.*/PRETTY_NAME="AndroOS"/; s/^NAME=.*/NAME="AndroOS"/' /usr/lib/os-release
echo 'AndroOS \l' > /etc/issue
plymouth-set-default-theme -R androos
: > /etc/motd
H

cat > config/hooks/normal/0900-boot.hook.binary <<'H'
#!/bin/sh
set -e
K=$(cd live && ls vmlinuz* | head -n1)
I=$(cd live && ls initrd* | head -n1)
A="boot=live quiet splash loglevel=0 systemd.show_status=false vt.global_cursor_default=0"
mkdir -p boot/grub isolinux
cat > boot/grub/grub.cfg <<G
set default=0
set timeout=3
if loadfont /boot/grub/unicode.pf2; then
  insmod all_video
  insmod gfxterm
  insmod png
  terminal_output gfxterm
  background_image /splash.png
fi
menuentry "AndroOS" {
  linux /live/$K $A
  initrd /live/$I
}
menuentry "AndroOS (modo seguro)" {
  linux /live/$K boot=live nomodeset
  initrd /live/$I
}
G
cat > isolinux/isolinux.cfg <<S
DEFAULT androos
PROMPT 0
TIMEOUT 30
MENU TITLE AndroOS
MENU VSHIFT 12
MENU HSHIFT 20
MENU WIDTH 40
MENU COLOR screen 0 #00000000 #00000000 none
MENU COLOR border 0 #00000000 #00000000 none
MENU COLOR title 0 #00000000 #00000000 none
MENU COLOR unsel 0 #fff6f3ff #00000000 none
MENU COLOR sel 0 #ff151233 #ffff8a3d none
LABEL androos
  MENU LABEL Iniciar AndroOS
  KERNEL /live/$K
  APPEND initrd=/live/$I $A
S
if [ -f isolinux/vesamenu.c32 ]; then
  sed -i '1i UI vesamenu.c32\nMENU BACKGROUND /splash.png' isolinux/isolinux.cfg
fi
H
chmod +x config/hooks/normal/*

lb build
mv live-image-amd64.hybrid.iso "$REPO/salida/androos-amd64.iso"
cd "$REPO/salida"
sha256sum androos-amd64.iso > androos-amd64.iso.sha256
