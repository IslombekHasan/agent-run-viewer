// Brings an element into view inside its scrolling box only, so the page itself never jumps.
export function scrollIntoViewWithinBox(element: HTMLElement) {
  let box = element.parentElement;
  while (box && box !== document.body) {
    const style = getComputedStyle(box);
    const scrollsVertically = /(auto|scroll)/.test(style.overflowY) && box.scrollHeight > box.clientHeight;
    const scrollsHorizontally = /(auto|scroll)/.test(style.overflowX) && box.scrollWidth > box.clientWidth;
    if (scrollsVertically || scrollsHorizontally) {
      break;
    }
    box = box.parentElement;
  }
  if (!box || box === document.body) {
    return;
  }

  const boxRect = box.getBoundingClientRect();
  const elementRect = element.getBoundingClientRect();
  if (elementRect.top < boxRect.top) {
    box.scrollTop -= boxRect.top - elementRect.top;
  } else if (elementRect.bottom > boxRect.bottom) {
    box.scrollTop += elementRect.bottom - boxRect.bottom;
  }
  if (elementRect.left < boxRect.left) {
    box.scrollLeft -= boxRect.left - elementRect.left;
  } else if (elementRect.right > boxRect.right) {
    box.scrollLeft += elementRect.right - boxRect.right;
  }
}
