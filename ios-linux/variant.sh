# Appen för bygget i WSL (kopierat från mobilfabriken/ios-linux 2026-12-13; en enda variant här).
#   . ios-linux/variant.sh [brainrot]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-brainrot}
case "$VARIANT" in
  brainrot) APPNAMN=EatABrainrot; BUNDLE=io.eightbitcat.eatabrainrot; APPID=6846432826; NAMN="Eat a Brainrot"; SCHEMA=eatabrainrot ;;
  *) echo "okänd variant «$VARIANT» (bara brainrot)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
