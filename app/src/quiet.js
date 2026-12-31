// Notices when the speaker has finished, from the loudness of each short slice of sound. Works out the room's own noise first.
// If the shop is so noisy that speech does not stand out, it never fires and the button still stops the recording.
export function finished({ quietFor = 1800, spokeFor = 400 } = {}) {
  let floor = Infinity, spoke = 0, quiet = 0;
  return (loud, ms) => {
    floor = Math.min(floor * 1.002, Math.max(loud, 0.002));
    if (loud > Math.max(0.012, floor * 3)) { spoke += ms; quiet = 0; } else quiet += ms;
    return spoke >= spokeFor && quiet >= quietFor;
  };
}
