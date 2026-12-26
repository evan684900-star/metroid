; Ce que l'installateur Windows fait de plus que celui d'electron-builder.
;
; Avant de poser une version, il lance le désinstallateur de l'ancienne, qui renonce (code 2) dès
; qu'un seul fichier est tenu : un antivirus qui lit, un reste du jeu en arrière-plan. D'origine,
; l'installateur abandonne avec lui au bout de quelques secondes. Ici il ferme ce qui reste du jeu,
; attend que les fichiers se libèrent, et pose la nouvelle version par-dessus l'ancienne.
; Les parties sont dans un autre dossier : rien ici n'y touche.

!include "LogicLib.nsh"

!macro netherionTry FILE
  ${if} ${FileExists} "${FILE}"
    ClearErrors
    FileOpen $R8 "${FILE}" a
    ${if} ${Errors}
      StrCpy $R6 "${FILE}"
    ${else}
      FileClose $R8
    ${endIf}
  ${endIf}
!macroend

; $R6 : un fichier de l'ancienne version qu'on ne peut pas encore remplacer, ou rien.
!macro netherionHeld
  StrCpy $R6 ""
  !insertmacro netherionTry "$INSTDIR\resources\app.asar"
  FindFirst $R7 $R9 "$INSTDIR\*.*"
  ${doWhile} $R9 != ""
    ${ifNot} ${FileExists} "$INSTDIR\$R9\*.*"
      !insertmacro netherionTry "$INSTDIR\$R9"
    ${endIf}
    FindNext $R7 $R9
  ${loop}
  FindClose $R7
  ClearErrors
!macroend

!macro customUnInstallCheck
  ${if} ${Errors}
  ${orIf} $R0 != 0
    DetailPrint "L'ancienne version tient encore (code $R0)."
    ${do}
      StrCpy $R5 0
      ${do}
        nsExec::Exec '"$SYSDIR\taskkill.exe" /F /IM "${APP_EXECUTABLE_FILENAME}"'
        Pop $R7
        !insertmacro netherionHeld
        ${if} $R6 == ""
        ${orIf} $R5 >= 40
          ${break}
        ${endIf}
        IntOp $R5 $R5 + 1
        Sleep 1000
      ${loop}
      ${if} $R6 == ""
        ${break}
      ${endIf}
      ${if} $LANGUAGE == 1036
        StrCpy $R5 "Un autre programme utilise encore un fichier de Nétherion :$\r$\n$R6$\r$\n$\r$\nFermez le jeu, attendez la fin d'une éventuelle analyse antivirus, puis cliquez sur Réessayer. Si rien n'y fait, redémarrez l'ordinateur et relancez l'installation.$\r$\n$\r$\nVos parties ne risquent rien."
      ${else}
        StrCpy $R5 "Another program is still using a file from Nétherion:$\r$\n$R6$\r$\n$\r$\nClose the game, let any antivirus scan finish, then click Retry. If that does not help, restart your computer and run the installer again.$\r$\n$\r$\nYour saved games are safe."
      ${endIf}
      ${if} ${Cmd} `MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "$R5" IDCANCEL`
        SetErrorLevel 2
        Quit
      ${endIf}
    ${loop}
  ${endIf}
  ClearErrors
!macroend
