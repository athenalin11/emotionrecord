// Web Alert: react-native-web's Alert.alert renders nothing, so this simulates it
// with the browser's alert / confirm while keeping the native Alert.alert interface.
const WebAlert = {
  alert(title, message, buttons) {
    const text = [title, message].filter(Boolean).join('\n\n');

    // No buttons or a single button: plain alert box
    if (!buttons || buttons.length <= 1) {
      window.alert(text);
      buttons?.[0]?.onPress?.();
      return;
    }

    // Multiple buttons: use confirm; "OK" triggers the action button, "Cancel" the cancel button
    const cancelBtn = buttons.find((b) => b.style === 'cancel');
    const actionBtn =
      [...buttons].reverse().find((b) => b.style !== 'cancel') || buttons[buttons.length - 1];
    const labels = `\n\n[OK] = ${actionBtn.text}` + (cancelBtn ? `   [Cancel] = ${cancelBtn.text}` : '');

    if (window.confirm(text + labels)) {
      actionBtn.onPress?.();
    } else {
      cancelBtn?.onPress?.();
    }
  },
};

export default WebAlert;
