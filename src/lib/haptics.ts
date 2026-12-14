/**
 * A light tap under the finger, as a native switch gives. Call it from the
 * handler of the press itself: browsers ignore it outside a user gesture.
 */
export function tapHaptic() {
  if ("vibrate" in navigator) {
    navigator.vibrate(10);
    return;
  }

  // Safari on iOS has no vibration, but taps once whenever a switch input
  // flips, even one out of sight, from iOS 18 on.
  const label = document.createElement("label");
  const input = document.createElement("input");
  input.type = "checkbox";
  input.setAttribute("switch", "");
  label.append(input);
  label.style.display = "none";
  document.body.append(label);
  label.click();
  label.remove();
}
