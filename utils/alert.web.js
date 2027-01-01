// 網頁版 Alert：react-native-web 的 Alert.alert 不會顯示任何東西，
// 這裡用瀏覽器的 alert / confirm 模擬，介面與原生 Alert.alert 相同。
const WebAlert = {
  alert(title, message, buttons) {
    const text = [title, message].filter(Boolean).join('\n\n');

    // 沒有按鈕或只有一個按鈕：一般提示框
    if (!buttons || buttons.length <= 1) {
      window.alert(text);
      buttons?.[0]?.onPress?.();
      return;
    }

    // 多個按鈕：用 confirm，「確定」觸發非取消按鈕，「取消」觸發取消按鈕
    const cancelBtn = buttons.find((b) => b.style === 'cancel');
    const actionBtn =
      [...buttons].reverse().find((b) => b.style !== 'cancel') || buttons[buttons.length - 1];
    const labels = `\n\n[確定] = ${actionBtn.text}` + (cancelBtn ? `　[取消] = ${cancelBtn.text}` : '');

    if (window.confirm(text + labels)) {
      actionBtn.onPress?.();
    } else {
      cancelBtn?.onPress?.();
    }
  },
};

export default WebAlert;
