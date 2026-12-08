const guideDialog = document.getElementById('guideDialog');
document.getElementById('showGuide').addEventListener('click', () => guideDialog.showModal());
guideDialog.addEventListener('click', event => {
  if (event.target === guideDialog) {
    const rect = guideDialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) guideDialog.close();
  }
});
function postcardDate() {
  const now = new Date();
  document.getElementById('postDate').textContent = [now.getFullYear(), String(now.getMonth()+1).padStart(2,'0'), String(now.getDate()).padStart(2,'0')].join(' . ');
}
postcardDate();
document.addEventListener('visibilitychange', postcardDate);

// Match the separate button to the painted sign, including the cropped mobile view.
const nameTag = document.getElementById('nameTag');
const artFrame = nameTag.parentElement;
function positionNameTag() {
  const svg = document.querySelector('#scene > svg');
  if (!svg) return;
  const bounds = svg.getBoundingClientRect();
  const frame = artFrame.getBoundingClientRect();
  nameTag.style.left = bounds.left - frame.left + bounds.width * 557 / 760 + 'px';
  nameTag.style.top = bounds.top - frame.top + bounds.height * 257 / 420 + 'px';
  nameTag.style.width = bounds.width * 74 / 760 + 'px';
  nameTag.style.height = bounds.height * 48 / 420 + 'px';
}
new ResizeObserver(positionNameTag).observe(artFrame);
positionNameTag();
