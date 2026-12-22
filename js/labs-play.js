/* Labs, playable pieces · albertglosada.com/labs
   Two experiments can be used inside their own card: the Barcelona sky (day / night switch, specks that make way for
   the pointer, a shooting star on click at night) and the brick baseplate (press, drag, release).
   Smaller, self-contained versions of js/footer-sky.js and js/footer-lego.js, which are tied to the closing of their page.
   js/labs.js loads this file only on /labs and calls __agLabsPlay.sky(host) or .bricks(host), where host is an empty box
   of the card's size. Each returns nothing and stops by itself when its box leaves the page.
   Reduced motion: a still sky, instant switch, no snapping. Both sleep off screen. Styles in css/labs.css. */
(function () {
  "use strict";
  if (window.__agLabsPlay) return;
  var still = matchMedia("(prefers-reduced-motion:reduce)");
  function el(tag, cls, parent) { var e = document.createElement(tag); e.className = cls; if (parent) parent.appendChild(e); return e; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- Barcelona sky ---------- */
  var DAY = [[0, "#1f8aa2"], [.35, "#15798f"], [.6, "#117189"], [.8, "#0e6a82"], [1, "#0c6680"]];
  var NIGHT = [[0, "#1d2b45"], [.35, "#172339"], [.7, "#121c2f"], [1, "#0f1828"]];
  var TINTS = ["255,247,236", "255,247,236", "255,247,236", "252,200,212", "246,208,168", "214,224,255"];
  var SUN = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="8" cy="8" r="2.75" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 1.5v1.4M8 13.1v1.4M1.5 8h1.4M13.1 8h1.4M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
  var MOON = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M13.2 9.6A5.4 5.4 0 0 1 6.4 2.8a5.4 5.4 0 1 0 6.8 6.8z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>';

  /* The city at the foot of the sky, seen from the sea south of the port. Built from measured data by scripts/labs-skyline.py:
     relief of Collserola and Montjuic, real heights and footprints, one scale for the city; the empty stretches are shortened.
     Hills: Montjuic castle, Collserola tower, Tibidabo. Town: Columbus, W hotel, Sagrada Familia, Torre Glories, Hotel Arts,
     Torre Mapfre, Melia Sky, Diagonal ZeroZero, Sant Adria chimneys. Near: the bell towers, in front. Lights: windows, at night. */
  var CITY = '<svg class="ag-labs-city" viewBox="0 0 1088 200" aria-hidden="true">' +
    '<path class="hills" d="M0 200L0 179.3L6 177L12 174.1L18 170.6L24 166.5L30 163.4L36 159.8L42 153L48 145.5L54 143.6L60 147.2L66 148.6L72 147.3L78 143.8L84 141.6L90 141.6L96 142.2L102 143.5L108 144.7L114 145.9L120 147.2L126 148.2L132 148.9L138 149.2L144 149.2L150 148.8L156 148.3L162 147.4L168 146.6L174 145.9L180 144.9L186 143.4L192 140.4L198 138.1L204 136.3L210 135.2L216 134.1L222 133.6L228 133.9L234 133.5L240 132.3L246 130.9L252 129.7L258 128.9L264 128.2L270 131.3L276 137.6L282 143.1L288 143.6L294 141.2L300 143.9L306 146.7L312 147.6L318 149.4L324 153L330 156.5L336 158.2L342 158.4L348 158.7L354 158.9L360 159L366 159.1L372 159.1L378 159.2L384 159.3L390 159.6L396 159.9L402 160.1L408 160.5L414 161.1L420 161.9L426 162.4L432 162.9L438 163.3L444 163.7L450 164L456 164.3L462 164.7L468 165L474 165.2L480 165.4L486 165.7L492 166L498 166.4L504 166.7L510 166.9L516 167L522 166.7L528 166.3L534 165.7L540 164.8L546 164.1L552 163.5L558 162.9L564 162.4L570 162L576 161.8L582 162L588 162.4L594 162.8L600 163.1L606 163.3L612 163.6L618 164.1L624 164.9L630 165.6L636 166.5L642 167.4L648 168L654 168.5L660 169.2L666 169.8L672 170.5L678 171.1L684 171.7L690 172.3L696 172.8L702 173.3L708 173.6L714 174L720 174.4L726 174.7L732 175.1L738 175.1L744 175.1L750 175.5L756 176.3L762 176.7L768 177.8L774 179.5L780 181L786 183.6L792 186.6L798 189.3L804 192L810 193.6L816 194L822 192.8L828 190.8L834 187.6L840 184.6L846 181.4L852 178.6L858 176.2L864 174.1L870 171.3L876 170.3L882 170.3L888 170.9L894 171L900 170.2L906 168.4L912 166.2L918 164.6L924 161.7L930 159.1L936 157.4L942 155.8L948 154.9L954 155.2L960 155.7L966 156.4L972 157.6L978 159L984 159.9L990 160.7L996 161.2L1002 161.2L1008 160.8L1014 160.8L1020 163.6L1026 165.4L1032 160.1L1038 160.4L1044 164.5L1050 170.8L1056 179L1062 184.3L1068 189.1L1074 189.8L1080 191.5L1086 190.8L1088 200zM252 130.6L252 124.6L254.5 124.6L254.5 119.6L255 117.1L255.5 119.6L257 119.6L257 117.6L258.6 117.6L258.6 112.6L259.4 110.1L260.4 109.1L261.1 109.1L261.3 104.6L262 103.1L262.7 104.6L262.9 109.1L263.6 109.1L264.6 110.1L265.4 112.6L265.4 117.6L267 117.6L267 119.6L268.5 119.6L269 117.1L269.5 119.6L269.5 124.6L272 124.6L272 130.6zM204.2 138.1L204.2 122.1L201.6 121.1L201.6 111.1L204.2 110.1L204.3 98.1L204.7 98.1L204.7 84.1L205.3 84.1L205.3 98.1L205.7 98.1L205.8 110.1L208.4 111.1L208.4 121.1L205.8 122.1L205.8 138.1zM0 200L0 172L6 169.2L12 166.7L18 165.2L24 164L30 161.2L36 157.1L42 152.8L48 148.3L54 144.7L60 142.5L66 141.9L72 141.2L78 140.5L84 140.3L90 138.8L96 138.3L102 138.3L108 138.4L114 139.3L120 140.5L126 141.9L132 144.1L138 146.7L144 149.3L150 151.2L156 153.4L162 155.4L168 157.3L174 159.4L180 161.8L186 164.1L192 166.4L198 168.4L204 170.4L210 172L214 200zM68 142.5L71 135.5L86 135.5L86 133.5L92 133.5L92 127.5L96 127.5L96 133.5L101 133.5L101 135.5L111 135.5L114 143.5z"/>' +
    '<path class="town" d="M150 200L150 198.3L159 198.3L159 193.5L161.1 193.5L161.1 190.9L164.7 190.9L164.7 193.5L173 193.5L173 187.6L184 187.6L184 181.9L193 181.9L193 180.1L195.3 180.1L195.3 177.5L198.9 177.5L198.9 180.1L204 180.1L204 175.9L213 175.9L213 176.2L220 176.2L220 173.7L222.9 173.7L222.9 171.1L226.5 171.1L226.5 173.7L231 173.7L231 180.5L242 180.5L242 176.9L246.8 176.9L246.8 174.3L250.4 174.3L250.4 176.9L256 176.9L256 175.9L263 175.9L263 180.7L267.1 180.7L267.1 178.1L270.7 178.1L270.7 180.7L274 180.7L274 178.7L285 178.7L285 182.3L289.7 182.3L289.7 179.7L293.3 179.7L293.3 182.3L299 182.3L299 180L308 180L308 180.5L315 180.5L315 179.2L320.2 179.2L320.2 176.6L323.8 176.6L323.8 179.2L329 179.2L329 179L335 179L335 176.4L338.6 176.4L338.6 179L343 179L343 182.3L350 182.3L350 181.8L359 181.8L359 180.1L365.5 180.1L365.5 177.5L369.1 177.5L369.1 180.1L373 180.1L373 179.2L376 179.2L376 176.6L379.6 176.6L379.6 179.2L384 179.2L384 181.6L391 181.6L391 176.3L402 176.3L402 180.4L411 180.4L411 177.5L420 177.5L420 178.1L427 178.1L427 176L434 176L434 173.8L445 173.8L445 174.8L452 174.8L452 173.3L463 173.3L463 173.5L477 173.5L477 174.9L484 174.9L484 176L493 176L493 180.4L497.9 180.4L497.9 177.8L501.5 177.8L501.5 180.4L504 180.4L504 176.7L507.4 176.7L507.4 174.1L511 174.1L511 176.7L515 176.7L515 173.7L517.9 173.7L517.9 171.1L521.5 171.1L521.5 173.7L526 173.7L526 174.5L533 174.5L533 177.1L542 177.1L542 175L551 175L551 175.5L558 175.5L558 172.6L567 172.6L567 174.1L576 174.1L576 174.2L578.2 174.2L578.2 171.6L581.8 171.6L581.8 174.2L590 174.2L590 176.3L595 176.3L595 173.7L598.6 173.7L598.6 176.3L601 176.3L601 175.1L606 175.1L606 172.5L609.6 172.5L609.6 175.1L615 175.1L615 174.6L624 174.6L624 179L633 179L633 176.2L635.2 176.2L635.2 173.6L638.8 173.6L638.8 176.2L647 176.2L647 182.1L658 182.1L658 180.3L667 180.3L667 182.9L671.8 182.9L671.8 180.3L675.4 180.3L675.4 182.9L678 182.9L678 178.3L685 178.3L685 178.4L699 178.4L699 182.1L706 182.1L706 184L713 184L713 175.2L722 175.2L722 178.8L736 178.8L736 179.5L750 179.5L750 182.5L753.5 182.5L753.5 179.9L757.1 179.9L757.1 182.5L761 182.5L761 178.4L772 178.4L772 182.3L779 182.3L779 181.6L788 181.6L788 179.1L790.5 179.1L790.5 176.5L794.1 176.5L794.1 179.1L799 179.1L799 179.4L813 179.4L813 180.2L820.5 180.2L820.5 177.6L824.1 177.6L824.1 180.2L827 180.2L827 176.7L834 176.7L834 183L845 183L845 181.2L859 181.2L859 180.3L868 180.3L868 181.3L879 181.3L879 175.3L881.5 175.3L881.5 172.7L885.1 172.7L885.1 175.3L893 175.3L893 172.8L900 172.8L900 176.9L903.1 176.9L903.1 174.3L906.7 174.3L906.7 176.9L911 176.9L911 177.4L918 177.4L918 176.2L921.6 176.2L921.6 173.6L925.2 173.6L925.2 176.2L929 176.2L929 176.9L943 176.9L943 184.4L950.8 184.4L950.8 181.8L954.4 181.8L954.4 184.4L957 184.4L957 189.8L964 189.8L964 183.1L968.6 183.1L968.6 180.5L972.2 180.5L972.2 183.1L975 183.1L975 189.8L989 189.8L989 184.5L998 184.5L998 189L1012 189L1012 185.1L1021 185.1L1021 185.6L1030 185.6L1030 185.2L1039 185.2L1039 185.4L1050 185.4L1050 184.3L1057 184.3L1057 184.4L1064 184.4L1064 184.7L1071 184.7L1071 184.1L1085 184.1L1085 184.8L1088 184.8L1088 200zM292.8 200L292.8 195.2L296 192.8L297.3 188.8L298.6 188L298.8 164.8L297.3 162.4L297.3 160.8L298.7 160L298.9 157.6L299.2 154.4L300.1 152.8L300.8 154.1L303.5 153.4L303.5 154.1L301 155.5L301.2 160L302.7 160.8L302.7 162.4L301.2 164.8L301.4 188L302.7 188.8L304 192.8L307.2 195.2L307.2 200zM331.2 200L331.2 121L358.2 121L359.6 121.7L362.2 123.2L364.2 124.6L365.7 126.1L366.9 127.5L368 129L369 130.5L369.8 131.9L370.5 133.4L371.3 134.9L372 136.3L372.5 137.8L373.1 139.3L373.6 140.7L374.3 142.5L375.1 144.7L375.8 146.9L376.4 149.1L376.8 151.7L377.2 154.6L377.6 157.6L377.9 160.5L378.2 164.9L378.4 170.7L378.6 180.2L378.6 193.4L378.6 200zM313.6 200L313.6 179.5L332.8 179.5L332.8 200zM407.4 200L407.4 161.5L407.8 148.6L408.4 137.5L409.2 129L410 123.8L410.3 121.7L409.8 120L409.8 118.3L410.6 116.5L411 114.4L411.4 114.4L411.8 116.5L412.6 118.3L412.6 120L412.1 121.7L412.4 123.8L413.2 129L414 137.5L414.6 148.6L415 161.5L415 200zM411.4 200L411.4 159.7L411.8 146.2L412.4 134.6L413.2 125.6L414 120.3L414.3 118L413.8 116.2L413.8 114.4L414.6 112.6L415 110.4L415.4 110.4L415.8 112.6L416.6 114.4L416.6 116.2L416.1 118L416.4 120.3L417.2 125.6L418 134.6L418.6 146.2L419 159.7L419 200zM419.4 200L419.4 159.7L419.8 146.2L420.4 134.6L421.2 125.6L422 120.3L422.3 118L421.8 116.2L421.8 114.4L422.6 112.6L423 110.4L423.4 110.4L423.8 112.6L424.6 114.4L424.6 116.2L424.1 118L424.4 120.3L425.2 125.6L426 134.6L426.6 146.2L427 159.7L427 200zM424.2 200L424.2 161.5L424.6 148.6L425.2 137.5L426 129L426.8 123.8L427.1 121.7L426.6 120L426.6 118.3L427.4 116.5L427.8 114.4L428.2 114.4L428.6 116.5L429.4 118.3L429.4 120L428.9 121.7L429.2 123.8L430 129L430.8 137.5L431.4 148.6L431.8 161.5L431.8 200zM446.6 200L446.6 164.7L447 153L447.6 142.8L448.4 134.9L449.2 130.2L449.5 128.3L449 126.7L449 125.1L449.8 123.6L450.2 121.6L450.6 121.6L451 123.6L451.8 125.1L451.8 126.7L451.3 128.3L451.6 130.2L452.4 134.9L453.2 142.8L453.8 153L454.2 164.7L454.2 200zM450.6 200L450.6 161.5L451 148.6L451.6 137.5L452.4 129L453.2 123.8L453.5 121.7L453 120L453 118.3L453.8 116.5L454.2 114.4L454.6 114.4L455 116.5L455.8 118.3L455.8 120L455.3 121.7L455.6 123.8L456.4 129L457.2 137.5L457.8 148.6L458.2 161.5L458.2 200zM460.2 200L460.2 161.5L460.6 148.6L461.2 137.5L462 129L462.8 123.8L463.1 121.7L462.6 120L462.6 118.3L463.4 116.5L463.8 114.4L464.2 114.4L464.6 116.5L465.4 118.3L465.4 120L464.9 121.7L465.2 123.8L466 129L466.8 137.5L467.4 148.6L467.8 161.5L467.8 200zM464.2 200L464.2 164.7L464.6 153L465.2 142.8L466 134.9L466.8 130.2L467.1 128.3L466.6 126.7L466.6 125.1L467.4 123.6L467.8 121.6L468.2 121.6L468.6 123.6L469.4 125.1L469.4 126.7L468.9 128.3L469.2 130.2L470 134.9L470.8 142.8L471.4 153L471.8 164.7L471.8 200zM422.3 200L422.3 134.4L422.6 121.6L423.4 111.2L424.5 104L425.4 100L425.8 98.4L424.5 95.6L425 94.4L426.1 94.1L426.5 92L427.1 92L427.5 94.1L428.6 94.4L429.1 95.6L427.8 98.4L428.2 100L429.1 104L430.2 111.2L431 121.6L431.3 134.4L431.3 200zM448.7 200L448.7 134.4L449 121.6L449.8 111.2L450.9 104L451.8 100L452.2 98.4L450.9 95.6L451.4 94.4L452.5 94.1L452.9 92L453.5 92L453.9 94.1L455 94.4L455.5 95.6L454.2 98.4L454.6 100L455.5 104L456.6 111.2L457.4 121.6L457.7 134.4L457.7 200zM432.3 200L432.3 183.2L432.3 149.6L432.4 128.8L432.7 120.8L433 113.2L433.5 106L434 99.4L434.6 93.4L435.3 88.4L436 84.4L436.7 81.2L437.3 78.8L437.9 77.1L438.2 76.1L438.4 75.6L438.4 70.8L434.6 70.8L434.6 67.4L438.4 67.4L438.4 62L441.6 62L441.6 67.4L445.4 67.4L445.4 70.8L441.6 70.8L441.6 75.6L441.8 76.1L442.1 77.1L442.7 78.8L443.3 81.2L444 84.4L444.7 88.4L445.4 93.4L446 99.4L446.5 106L447 113.2L447.3 120.8L447.6 128.8L447.7 149.6L447.7 183.2L447.7 200zM406.4 200L406.4 176L408.8 164.8L419.2 160L420.8 152L430.4 140.8L449.6 140.8L459.2 152L464 160L472.8 164.8L476 174.4L480 176L480 200zM624.6 200L624.6 136L624.6 129.8L624.9 124.2L625.3 118.7L625.8 113.4L626.5 108.4L627.4 103.7L628.3 99.4L629.5 95.6L630.7 92.3L632.1 89.5L633.7 87.3L635.4 85.8L637.3 84.8L640 84.5L642.7 84.8L644.6 85.8L646.3 87.3L647.9 89.5L649.3 92.3L650.5 95.6L651.7 99.4L652.6 103.7L653.5 108.4L654.2 113.4L654.7 118.7L655.1 124.2L655.4 129.8L655.4 136L655.4 200zM698.4 200L698.4 89.6L725.6 89.6L725.6 200zM698.4 89.6L698.4 76.8L699.8 76.8L699.8 89.6zM707.2 89.6L707.2 76.8L708.6 76.8L708.6 89.6zM715.4 89.6L715.4 76.8L716.8 76.8L716.8 89.6zM724.2 89.6L724.2 76.8L725.6 76.8L725.6 89.6zM698.4 78.2L698.4 76.8L725.6 76.8L725.6 78.2zM698.4 84.4L698.4 83.4L725.6 83.4L725.6 84.4zM704 89.6L704 85.6L720 85.6L720 89.6zM743.8 200L743.8 80L745.4 80L745.4 76.8L768.6 76.8L768.6 80L770.2 80L770.2 200zM830.4 200L830.4 116.8L839.2 116.8L839.2 107.2L848.8 107.2L848.8 200zM922 200L922 112L940.4 115.2L940.4 200zM987.2 200L988.3 85.7L988 85.7L988 84L994 84L994 85.7L993.7 85.7L994.8 200zM1014.2 200L1015.3 85.7L1015 85.7L1015 84L1021 84L1021 85.7L1020.7 85.7L1021.8 200zM1041.2 200L1042.3 85.7L1042 85.7L1042 84L1048 84L1048 85.7L1047.7 85.7L1048.8 200zM979.7 200L979.7 165.2L984.4 165.2L984.4 157.1L1051.6 157.1L1051.6 165.2L1056.3 165.2L1056.3 200z"/>' +
    '<path class="near" d="M407.4 176.9L407.4 161.5L407.8 148.6L408.4 137.5L409.2 129L410 123.8L410.3 121.7L409.8 120L409.8 118.3L410.6 116.5L411 114.4L411.4 114.4L411.8 116.5L412.6 118.3L412.6 120L412.1 121.7L412.4 123.8L413.2 129L414 137.5L414.6 148.6L415 161.5L415 176.9zM411.4 175.8L411.4 159.7L411.8 146.2L412.4 134.6L413.2 125.6L414 120.3L414.3 118L413.8 116.2L413.8 114.4L414.6 112.6L415 110.4L415.4 110.4L415.8 112.6L416.6 114.4L416.6 116.2L416.1 118L416.4 120.3L417.2 125.6L418 134.6L418.6 146.2L419 159.7L419 175.8zM419.4 175.8L419.4 159.7L419.8 146.2L420.4 134.6L421.2 125.6L422 120.3L422.3 118L421.8 116.2L421.8 114.4L422.6 112.6L423 110.4L423.4 110.4L423.8 112.6L424.6 114.4L424.6 116.2L424.1 118L424.4 120.3L425.2 125.6L426 134.6L426.6 146.2L427 159.7L427 175.8zM424.2 176.9L424.2 161.5L424.6 148.6L425.2 137.5L426 129L426.8 123.8L427.1 121.7L426.6 120L426.6 118.3L427.4 116.5L427.8 114.4L428.2 114.4L428.6 116.5L429.4 118.3L429.4 120L428.9 121.7L429.2 123.8L430 129L430.8 137.5L431.4 148.6L431.8 161.5L431.8 176.9zM446.6 178.8L446.6 164.7L447 153L447.6 142.8L448.4 134.9L449.2 130.2L449.5 128.3L449 126.7L449 125.1L449.8 123.6L450.2 121.6L450.6 121.6L451 123.6L451.8 125.1L451.8 126.7L451.3 128.3L451.6 130.2L452.4 134.9L453.2 142.8L453.8 153L454.2 164.7L454.2 178.8zM450.6 176.9L450.6 161.5L451 148.6L451.6 137.5L452.4 129L453.2 123.8L453.5 121.7L453 120L453 118.3L453.8 116.5L454.2 114.4L454.6 114.4L455 116.5L455.8 118.3L455.8 120L455.3 121.7L455.6 123.8L456.4 129L457.2 137.5L457.8 148.6L458.2 161.5L458.2 176.9zM460.2 176.9L460.2 161.5L460.6 148.6L461.2 137.5L462 129L462.8 123.8L463.1 121.7L462.6 120L462.6 118.3L463.4 116.5L463.8 114.4L464.2 114.4L464.6 116.5L465.4 118.3L465.4 120L464.9 121.7L465.2 123.8L466 129L466.8 137.5L467.4 148.6L467.8 161.5L467.8 176.9zM464.2 178.8L464.2 164.7L464.6 153L465.2 142.8L466 134.9L466.8 130.2L467.1 128.3L466.6 126.7L466.6 125.1L467.4 123.6L467.8 121.6L468.2 121.6L468.6 123.6L469.4 125.1L469.4 126.7L468.9 128.3L469.2 130.2L470 134.9L470.8 142.8L471.4 153L471.8 164.7L471.8 178.8z"/>' +
    '<path class="lights" d="M396.3 194.4h1.3v1.8h-1.3zM951.1 196h1.3v1.8h-1.3zM242.3 187.8h1.3v1.8h-1.3zM671.5 187.8h1.3v1.8h-1.3zM879.9 190.9h1.3v1.8h-1.3zM1014.7 191.4h1.3v1.8h-1.3zM735.7 192.5h1.3v1.8h-1.3zM717.9 187.1h1.3v1.8h-1.3zM493.2 192.1h1.3v1.8h-1.3zM725.3 189.9h1.3v1.8h-1.3zM739.7 193.4h1.3v1.8h-1.3zM1017.1 194.2h1.3v1.8h-1.3zM889.9 189.9h1.3v1.8h-1.3zM968 195.3h1.3v1.8h-1.3zM760.3 187.9h1.3v1.8h-1.3zM484.1 192.7h1.3v1.8h-1.3zM348.6 188.1h1.3v1.8h-1.3zM723.7 191.3h1.3v1.8h-1.3zM855.5 195.2h1.3v1.8h-1.3zM906.5 195.1h1.3v1.8h-1.3zM355.4 187.1h1.3v1.8h-1.3zM773.7 187.1h1.3v1.8h-1.3zM263.2 187.7h1.3v1.8h-1.3zM1058.1 194.5h1.3v1.8h-1.3zM614.8 188h1.3v1.8h-1.3zM390.2 188.9h1.3v1.8h-1.3zM773.1 188.3h1.3v1.8h-1.3zM797.1 188.1h1.3v1.8h-1.3zM403.5 191.6h1.3v1.8h-1.3zM389.3 192.7h1.3v1.8h-1.3zM847.7 191.2h1.3v1.8h-1.3zM659 191.9h1.3v1.8h-1.3zM897.7 191.4h1.3v1.8h-1.3zM1043.4 193.2h1.3v1.8h-1.3zM710 193.7h1.3v1.8h-1.3zM980.3 191.9h1.3v1.8h-1.3zM686.4 188.6h1.3v1.8h-1.3zM220.4 191.4h1.3v1.8h-1.3zM713 116h1.3v1.8h-1.3zM709 122h1.3v1.8h-1.3zM709 170h1.3v1.8h-1.3zM709 134h1.3v1.8h-1.3zM705 116h1.3v1.8h-1.3zM713 122h1.3v1.8h-1.3zM701 164h1.3v1.8h-1.3zM750 170h1.3v1.8h-1.3zM754 164h1.3v1.8h-1.3zM746 164h1.3v1.8h-1.3zM758 104h1.3v1.8h-1.3zM762 116h1.3v1.8h-1.3zM762 128h1.3v1.8h-1.3zM766 128h1.3v1.8h-1.3zM841 176h1.3v1.8h-1.3zM837 164h1.3v1.8h-1.3zM833 158h1.3v1.8h-1.3zM833 146h1.3v1.8h-1.3zM833 170h1.3v1.8h-1.3zM841 176h1.3v1.8h-1.3zM841 122h1.3v1.8h-1.3zM338 146h1.3v1.8h-1.3zM338 146h1.3v1.8h-1.3zM346 170h1.3v1.8h-1.3zM334 152h1.3v1.8h-1.3zM342 146h1.3v1.8h-1.3zM334 146h1.3v1.8h-1.3zM350 170h1.3v1.8h-1.3z"/></svg>';

  /* 1 between Barcelona's sunrise and sunset, else 0 (NOAA's short formula, good to a few minutes). */
  function isDayInBarcelona() {
    var d = new Date(), lat = 41.39 * Math.PI / 180, lon = 2.17;
    var n = Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5), g = 2 * Math.PI / 365 * (n - 1);
    var eq = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g));
    var de = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g);
    var ha = Math.acos(Math.cos(90.833 * Math.PI / 180) / (Math.cos(lat) * Math.cos(de)) - Math.tan(lat) * Math.tan(de)) * 180 / Math.PI;
    var m = d.getUTCHours() * 60 + d.getUTCMinutes(), noon = 720 - 4 * lon - eq;
    return Math.abs(m - noon) < 4 * ha ? 1 : 0;
  }
  function picked() {
    var k; try { k = sessionStorage.getItem("agSkyPick"); } catch (e) {} // shared with the closing of the home
    return k === "dia" ? 1 : k === "noche" ? 0 : null;
  }

  function sky(host) {
    var cv = el("canvas", "ag-labs-sky", host), ctx = cv.getContext("2d");
    host.insertAdjacentHTML("beforeend", CITY);
    var clock = el("span", "ag-labs-clock", host), sw = el("button", "ag-labs-switch", host);
    clock.setAttribute("role", "img"); clock.innerHTML = '<span class="ag-labs-place">Barcelona</span><span class="ag-labs-time"><span></span><i>:</i><span></span></span>';
    var time = clock.lastChild;
    sw.type = "button"; sw.setAttribute("role", "switch"); sw.setAttribute("aria-label", "Daytime sky");
    sw.innerHTML = "<b></b><span>" + SUN + "</span><span>" + MOON + "</span>";

    var W = 0, H = 0, D = 1, day = document.createElement("canvas"), night = document.createElement("canvas"), specks = [], stars = [];
    var p0 = picked(), mix = p0 === null ? isDayInBarcelona() : p0, from = mix, to = mix, at = 0;
    var mouse = null, trails = [], visible = false, raf = 0, last = 0, next = 0, minute = "";

    function gradient(c, stops) {
      c.width = cv.width; c.height = cv.height;
      var g = c.getContext("2d"), l = g.createLinearGradient(0, 0, 0, c.height);
      stops.forEach(function (s) { l.addColorStop(s[0], s[1]); });
      g.fillStyle = l; g.fillRect(0, 0, c.width, c.height);
      return g;
    }
    function mist(g, k, rgb) {
      var c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height;
      var m = c.getContext("2d"), o, x, y, r, a;
      m.setTransform(D, 0, 0, D, 0, 0);
      for (var i = 0; i < 18; i++) {
        x = Math.random() * W; y = Math.random() * H * (x < W * .3 ? .8 : .25); r = (.12 + Math.random() * .22) * W; a = .1 + Math.random() * .1;
        o = m.createRadialGradient(x, y, 0, x, y, r);
        o.addColorStop(0, "rgba(" + rgb + "," + a + ")"); o.addColorStop(.5, "rgba(" + rgb + "," + a * .42 + ")"); o.addColorStop(1, "rgba(" + rgb + ",0)");
        m.fillStyle = o; m.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
      // almost none behind the small white "Barcelona", less behind the hour: white text needs the darker sky
      m.globalCompositeOperation = "destination-out";
      [[30, 250, 2.2, .95], [H / 2, H * .5, Math.min(2, W / H), .6]].forEach(function (s) { // y, radius, stretch, how much goes
        m.setTransform(D * s[2], 0, 0, D, W / 2 * D, s[0] * D);
        o = m.createRadialGradient(0, 0, 0, 0, 0, s[1]); [1, .88, .55, .2, 0].forEach(function (k, i) { o.addColorStop(i / 4, "rgba(0,0,0," + s[3] * k + ")"); }); // soft edge: no visible hole
        m.fillStyle = o; m.fillRect(-s[1], -s[1], 2 * s[1], 2 * s[1]);
      });
      g.globalAlpha = k; g.drawImage(c, 0, 0); g.globalAlpha = 1;
      if (k === 1) { // the day's top is its lightest blue: a soft darker patch keeps "Barcelona" readable (4.5:1)
        g.setTransform(D * 2.4, 0, 0, D, W / 2 * D, 0); o = g.createRadialGradient(0, 30, 0, 0, 30, 190);
        [.62, .5, .26, .08, 0].forEach(function (v, i) { o.addColorStop(i / 4, "rgba(12,102,128," + v + ")"); });
        g.fillStyle = o; g.fillRect(-200, 0, 400, 230); g.setTransform(1, 0, 0, 1, 0, 0);
      }
      // a faint grain breaks the banding of such soft gradients
      var im = g.getImageData(0, 0, cv.width, cv.height), d = im.data;
      for (var q = 0; q < d.length; q += 4) { var n = Math.random() * 3 - 1.5; d[q] += n; d[q + 1] += n; d[q + 2] += n; }
      g.putImageData(im, 0, 0);
    }
    function dots(n, dayTime) {
      var o = [];
      for (var i = 0; i < n; i++) {
        var s = Math.random(), big = s > .95;
        o.push({ x: Math.random() * W, y: Math.random() * H, dx: 0, dy: 0, soft: big, r: s < .72 ? .4 + Math.random() * .35 : big ? 1.3 + Math.random() * .8 : .75 + Math.random() * .45,
          a: dayTime ? .3 + Math.random() * .5 : .25 + Math.random() * .5, c: dayTime ? "255,255,255" : TINTS[Math.floor(Math.random() * TINTS.length)],
          vx: dayTime ? (Math.random() - .5) * 3 : 0, vy: dayTime ? -1 - Math.random() * 3.5 : 0, sp: .4 + Math.random() * .9, ph: Math.random() * 6.28 });
      }
      return o;
    }
    function size() {
      var w = host.clientWidth, h = host.clientHeight;
      if (!w || !h || (w === W && h === H)) return;
      W = w; H = h; D = Math.min(2, Math.max(1, devicePixelRatio || 1));
      cv.width = Math.round(W * D); cv.height = Math.round(H * D);
      mist(gradient(day, DAY), 1, "225,246,246"); mist(gradient(night, NIGHT), .3, "120,155,215");
      specks = dots(Math.round(W * H / 1900), true); stars = dots(Math.round(W * H / 2300), false);
      draw(performance.now());
    }
    function paint(list, t, k) {
      if (k < .005) return;
      list.forEach(function (p) {
        var x = ((p.x + p.vx * t) % W + W) % W, y = ((p.y + p.vy * t) % H + H) % H, tx = 0, ty = 0;
        if (mouse) { // they make way for the pointer, and drift back
          var ex = x - mouse.x, ey = y - mouse.y, d = Math.sqrt(ex * ex + ey * ey) || 1;
          if (d < 110) { var f = Math.pow(1 - d / 110, 2) * 46; tx = ex / d * f; ty = ey / d * f; }
        }
        p.dx += (tx - p.dx) * .14; p.dy += (ty - p.dy) * .14; x += p.dx; y += p.dy;
        var a = Math.min(1, p.a * (.72 + .28 * Math.sin(t * p.sp + p.ph)) + Math.min(.3, Math.hypot(p.dx, p.dy) / 60)) * k;
        if (p.soft) {
          var g = ctx.createRadialGradient(x, y, 0, x, y, p.r * 1.8);
          g.addColorStop(0, "rgba(" + p.c + "," + a + ")"); g.addColorStop(1, "rgba(" + p.c + ",0)"); ctx.fillStyle = g;
        } else ctx.fillStyle = "rgba(" + p.c + "," + a + ")";
        ctx.beginPath(); ctx.arc(x, y, p.r * (p.soft ? 1.8 : 1), 0, 6.283); ctx.fill();
      });
    }
    function star(x, y, now, out) {
      var dir = (x > W / 2) === !out ? -1 : 1, an = (16 + Math.random() * 18) * Math.PI / 180;
      trails.push({ x: x, y: y, dx: Math.cos(an) * dir, dy: Math.sin(an), sp: Math.min(260, W * .4), len: Math.min(190, W * .3), t: now, life: 1.3 });
    }
    function fall(now) { // on their own they keep off the hour: down the sides, or over it on narrow cards
      var r = Math.random(), wide = W > 600;
      if (wide) star(W * (Math.random() < .5 ? .1 + r * .15 : .9 - r * .15), Math.random() * H * .6, now, true);
      else star(r * W, Math.random() * H * .1, now);
    }
    function draw(now) {
      var t = still.matches ? 0 : now / 1000;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(night, 0, 0);
      if (mix > 0) { ctx.globalAlpha = mix; ctx.drawImage(day, 0, 0); ctx.globalAlpha = 1; }
      ctx.setTransform(D, 0, 0, D, 0, 0);
      paint(stars, t, 1 - mix); paint(specks, t, mix);
      trails = trails.filter(function (m) {
        var p = (now - m.t) / 1000 / m.life; if (p >= 1) return false;
        if (p < 0) return true;
        var e = (1 - Math.pow(1 - p, 2)) * m.sp * m.life, a = Math.min(1, p / .12) * (p > .55 ? 1 - (p - .55) / .45 : 1) * (1 - mix);
        var x = m.x + m.dx * e, y = m.y + m.dy * e, L = m.len * Math.min(1, .3 + p * 2), tx = x - m.dx * L, ty = y - m.dy * L;
        var g = ctx.createLinearGradient(x, y, tx, ty);
        g.addColorStop(0, "rgba(255,250,246," + .9 * a + ")"); g.addColorStop(.3, "rgba(255,240,244," + .32 * a + ")"); g.addColorStop(1, "rgba(255,240,244,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - m.dy * .6, y + m.dx * .6); ctx.lineTo(tx, ty); ctx.lineTo(x + m.dy * .6, y - m.dx * .6); ctx.fill();
        ctx.fillStyle = "rgba(255,252,248," + a + ")"; ctx.beginPath(); ctx.arc(x, y, .9, 0, 6.283); ctx.fill();
        return true;
      });
    }
    function frame(now) {
      raf = 0;
      if (!host.isConnected) return stop();
      if (!visible || still.matches) return;
      raf = requestAnimationFrame(frame);
      if (now - last < 30) return;
      last = now;
      if (mix !== to) { var k = Math.min(1, (now - at) / 900); mix = k === 1 ? to : from + (to - from) * k * k * (3 - 2 * k); }
      if (!to && now > next) { if (next) fall(now); next = now + 6000 + Math.random() * 6000; }
      draw(now);
    }
    function start() { if (!raf && visible && !still.matches) raf = requestAnimationFrame(frame); }
    function go(v) {
      from = mix; to = v; at = performance.now();
      if (still.matches || !visible) { mix = v; if (W) draw(at); }
      host.classList.toggle("is-day", !!v); sw.setAttribute("aria-checked", v ? "true" : "false"); start();
    }
    function tell() {
      if (!host.isConnected) return stop();
      var t = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());
      if (t === minute) return;
      minute = t;
      time.firstChild.textContent = t.slice(0, 2); time.lastChild.textContent = t.slice(3, 5);
      clock.setAttribute("aria-label", "Barcelona, " + t);
      if (picked() === null) { var v = isDayInBarcelona(); if (v !== to) go(v); }
    }
    sw.addEventListener("click", function () {
      var v = to ? 0 : 1;
      try { sessionStorage.setItem("agSkyPick", v ? "dia" : "noche"); } catch (e) {}
      go(v);
    });
    function spot(e) { var r = host.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    host.addEventListener("pointermove", function (e) { mouse = spot(e); });
    ["pointerleave", "pointercancel"].forEach(function (n) { host.addEventListener(n, function () { mouse = null; }); });
    host.addEventListener("click", function (e) {
      if (still.matches || to || sw.contains(e.target)) return;
      var p = spot(e); star(p.x, p.y, performance.now()); start();
    });
    var beat = setInterval(tell, 1000);
    var io = new IntersectionObserver(function (es) { visible = es[es.length - 1].isIntersecting; start(); });
    var ro = new ResizeObserver(size);
    function stop() { clearInterval(beat); io.disconnect(); ro.disconnect(); }
    io.observe(host); ro.observe(host);
    go(mix); tell(); size();
  }

  /* ---------- bricks ---------- */
  var PAL = {
    yellow: ["#FFD43B", "#FFE066", "#D99A00"], red: ["#F0473C", "#FF6B60", "#B5221D"],
    blue: ["#3B82F0", "#5D9BFF", "#1A4FAE"], white: ["#F4F3EF", "#FFFFFF", "#C9C8C2"]
  };
  var SHAPES = [[4, 2], [2, 2], [2, 2], [4, 2], [2, 1], [1, 2], [2, 2], [1, 1], [2, 1], [1, 1]], TOP = 4;

  function bricks(host) {
    var plate = el("div", "ag-labs-plate", host), ghost = el("div", "ag-labs-ghost", host);
    var U = 0, cols = 0, rows = 0, ox = 0, oy = 0, list = [], held = null, hx = 0, hy = 0, id = null, key = "";

    // a brick covers columns c..c+w-1 and rows r..r+h-1, from the top left
    function hit(a, c, r, b) { return c < b.c + b.w && c + a.w > b.c && r < b.r + b.h && r + a.h > b.r; }
    function level(b, c, r) { return list.reduce(function (z, o) { return o !== b && hit(b, c, r, o) ? Math.max(z, o.z + 1) : z; }, 0); }
    function covered(b) { return list.some(function (o) { return o !== b && o.z > b.z && hit(b, b.c, b.r, o); }); }
    function spot(b, c, r) { return c >= 0 && r >= 0 && c + b.w <= cols && r + b.h <= rows && level(b, c, r) <= TOP ? { c: c, r: r } : null; }
    /* It lands where it is projected; if that spot is not allowed, on the nearest one that is. */
    function target(b, x, y) {
      var c0 = Math.round((x - ox) / U), r0 = Math.round((y - oy) / U), best = null, bd = 1e9;
      for (var c = 0; c < cols; c++) for (var r = 0; r < rows; r++) {
        var d = (c - c0) * (c - c0) + (r - r0) * (r - r0);
        if (d < bd && spot(b, c, r)) { best = { c: c, r: r }; bd = d; }
      }
      return best || { c: b.c, r: b.r };
    }
    function move(b, x, y, up) { b.el.style.transform = b.sh.style.transform = "translate(" + x + "px," + y + "px)" + (up ? " scale(1.06)" : ""); }
    function rest(b) {
      var z = b.z;
      b.el.style.zIndex = 11 + 2 * z; b.sh.style.zIndex = 10 + 2 * z;
      b.sh.style.boxShadow = z ? "0 1px 1.5px rgba(0,0,0,.55)," + (2 + 3 * z) + "px " + (5 + 6 * z) + "px " + (10 + 6 * z) + "px rgba(0,0,0,.38)" : "";
      move(b, ox + b.c * U, oy + b.r * U);
    }
    function make(d) {
      var p = PAL[d.col], s = "", k = U / 24;
      d.sh = el("div", "ag-labs-shade", host); d.el = el("div", "ag-labs-brick", host);
      [d.el, d.sh].forEach(function (e) { e.style.width = d.w * U + "px"; e.style.height = d.h * U + "px"; });
      d.el.style.background = p[0];
      d.el.style.boxShadow = "inset 0 -1.5px 0 " + p[2] + "66,inset 0 1px 0 rgba(255,255,255,.3),inset 0 0 0 .5px " + p[2] + "88";
      for (var i = 0; i < d.w; i++) for (var j = 0; j < d.h; j++)
        s += '<i style="left:' + (i * U + 5 * k) + "px;top:" + (j * U + 5 * k) + "px;width:" + 14 * k + "px;height:" + 14 * k + "px;background:radial-gradient(circle at 40% 35%," + p[1] + "," + p[0] + " 70%);box-shadow:1px 1.5px 1.5px " + p[2] + 'cc,inset 0 0 0 .5px rgba(255,255,255,.25)"></i>';
      d.el.innerHTML = s; d.z = 0; list.push(d); rest(d);
      d.el.addEventListener("pointerdown", function (e) {
        if (held || e.button > 0) return;
        e.preventDefault();
        if (covered(d)) { d.el.classList.remove("no"); void d.el.offsetWidth; d.el.classList.add("no"); return; } // one is on top of it
        var R = host.getBoundingClientRect();
        held = d; id = e.pointerId; hx = e.clientX - R.left - ox - d.c * U; hy = e.clientY - R.top - oy - d.r * U;
        try { d.el.setPointerCapture(id); } catch (err) {}
        [d.el, d.sh].forEach(function (n) { n.classList.remove("snap"); n.classList.add("up"); });
        host.classList.add("holding"); follow(e);
      });
      d.el.addEventListener("pointermove", function (e) { if (held === d && e.pointerId === id) follow(e); });
      d.el.addEventListener("pointerup", function (e) { if (held === d && e.pointerId === id) { follow(e); drop(true); } });
      d.el.addEventListener("pointercancel", function (e) { if (held === d && e.pointerId === id) drop(false); });
    }
    function follow(e) {
      var R = host.getBoundingClientRect(), x = e.clientX - R.left - hx, y = e.clientY - R.top - hy;
      move(held, x, y - 6, true);
      var t = held.t = target(held, x, y);
      ghost.style.cssText = "display:block;width:" + held.w * U + "px;height:" + held.h * U + "px;transform:translate(" + (ox + t.c * U) + "px," + (oy + t.r * U) + "px)";
    }
    function drop(keep) {
      var b = held; if (!b) return;
      held = null; id = null; ghost.style.display = "none"; host.classList.remove("holding");
      if (keep && b.t) { b.z = level(b, b.t.c, b.t.r); b.c = b.t.c; b.r = b.t.r; }
      [b.el, b.sh].forEach(function (n) { n.classList.remove("up"); n.classList.add("snap"); });
      rest(b);
    }
    /* Loose bricks in small groups, close but never touching; one colour never twice in a group. */
    function scatter() {
      var n = cols < 18 ? 6 : 10, groups = cols < 18 ? 2 : 3, cs = [], out = [];
      for (var g = 0; g < groups; g++) cs.push(shuffle(Object.keys(PAL)));
      SHAPES.slice(0, n).sort(function (a, b) { return b[0] * b[1] - a[0] * a[1]; }).forEach(function (s, i) {
        var turn = Math.random() < .3, d = { w: s[turn ? 1 : 0], h: s[turn ? 0 : 1], col: cs[i % groups][Math.floor(i / groups) % 4] }, best = null, bs = -1;
        var mx = cols * (i % groups + .5) / groups, my = rows * (i % groups % 2 ? .4 : .6);
        for (var k = 0; k < 300; k++) {
          var c = Math.round(mx + (Math.random() * 2 - 1) * cols / groups * .38 - d.w / 2), r = Math.round(my + (Math.random() * 2 - 1) * rows * .3 - d.h / 2), gap = 99;
          if (c < 1 || r < 1 || c + d.w > cols - 1 || r + d.h > rows - 1) continue;
          out.forEach(function (o) { gap = Math.min(gap, Math.max(o.c - c - d.w, c - o.c - o.w, o.r - r - d.h, r - o.r - o.h)); });
          if (gap < 1) continue;
          var sc = (gap <= 3 ? 1 : 0) + Math.random();
          if (sc > bs) { bs = sc; best = { c: c, r: r }; }
        }
        if (best) { d.c = best.c; d.r = best.r; out.push(d); }
      });
      return out;
    }
    function size() {
      var w = host.clientWidth, h = host.clientHeight, u = w < 600 ? 24 : 32;
      if (!w || !h || key === w + "x" + h) return;
      key = w + "x" + h;
      var nc = Math.floor(w / u), nr = Math.floor(h / u), same = list.length && u === U && nc === cols && nr === rows;
      drop(false); U = u; cols = nc; rows = nr; ox = Math.round((w - nc * u) / 2); oy = Math.round((h - nr * u) / 2);
      plate.style.setProperty("--u", u + "px"); plate.style.backgroundPosition = ox + "px " + oy + "px";
      if (same) return list.forEach(rest);
      list.forEach(function (b) { b.el.remove(); b.sh.remove(); }); list = [];
      scatter().forEach(make);
    }
    host.setAttribute("aria-hidden", "true"); // a toy for the pointer: the card's text says what it is
    host.addEventListener("dragstart", function (e) { e.preventDefault(); });
    var ro = new ResizeObserver(function () { host.isConnected ? size() : ro.disconnect(); });
    ro.observe(host); size();
  }

  window.__agLabsPlay = { sky: sky, bricks: bricks };
})();
