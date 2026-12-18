try { sessionStorage.setItem('jqHome','tiktok-local/'); } catch {}
const preview = document.querySelector('.showcase');
const decisions = document.querySelector('#decision');
const afterText = decisions.textContent;
const controls = document.querySelectorAll('.switch button');
controls.forEach((button,index) => button.addEventListener('click', () => {
  const after = index === 1;
  controls.forEach(b => b.setAttribute('aria-pressed',b === button));
  preview.children[0].src = after ? './send.jpg' : './solo.jpg';
  preview.children[0].alt = after ? 'Sender choosing two photos' : 'Single-player photo booth with four slots';
  preview.children[1].hidden = preview.children[2].hidden = !after;
  decisions.textContent = after ? afterText : 'One person fills all four slots and exports a PNG.';
}));
const copyButton = document.querySelector('#copy');
let feedbackTimer;
copyButton.addEventListener('click', async () => {
  const status = copyButton.nextElementSibling;
  try {
    await navigator.clipboard.writeText(copyButton.textContent);
    status.textContent = 'Copied!';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(copyButton);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    status.textContent = 'Selected';
  }
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => {status.textContent = '';},1800);
});
