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

  /* The city at the foot of the sky, seen from the sea south of the port. Built from measured data by scripts/labs-skyline/build.py:
     relief of Collserola and Montjuic, real heights and footprints, one scale for the city; the empty stretches are shortened.
     Hills: Montjuic castle, Collserola tower, Tibidabo. Town: Columbus, W hotel, Sagrada Familia, Torre Glories, Hotel Arts,
     Torre Mapfre, Melia Sky, Diagonal ZeroZero, Sant Adria chimneys. Two flat, solid silhouettes (Albert): nothing shows through. Lights: windows, at night. */
  var CITY = '<svg class="ag-labs-city" viewBox="0 0 1088 200" aria-hidden="true">' +
    '<path class="hills" d="M0 200L0 179.3L.4 179.1L1.1 178.8L2.2 178.4L3.8 177.9L5.2 177.3L6.8 176.6L8.2 175.9L9.8 175.2L11.2 174.4L12.8 173.6L14.2 172.8L15.8 171.9L17.2 171L18.8 170.1L20.2 169.1L21.8 168L23.2 167L24.8 166.1L26.2 165.3L27.8 164.5L29.2 163.7L30.8 162.9L32.2 162L33.8 161.1L35.2 160L36.8 158.7L38.2 157.3L39.8 155.6L41.2 153.8L42.8 152L44.2 150.2L45.8 148.3L47.2 146.8L48.8 145.6L50.2 144.8L51.8 144.3L53.2 144.2L54.8 144.4L56.2 145L57.8 145.9L59.2 146.6L60.8 147.2L62.2 147.7L63.8 148.1L65.2 148.2L66.8 148.3L68.2 148.1L69.8 147.8L71.2 147.3L72.8 146.7L74.2 146L75.8 145.1L77.2 144.3L78.8 143.6L80.2 143L81.8 142.5L83.2 142L84.8 141.8L86.2 141.6L87.8 141.6L89.2 141.6L90.8 141.7L92.2 141.8L93.8 142L95.2 142.2L96.8 142.4L98.2 142.7L99.8 143L101.2 143.3L102.8 143.6L104.2 143.9L105.8 144.2L107.2 144.5L108.8 144.8L110.2 145.1L111.8 145.4L113.2 145.7L114.8 146.1L116.2 146.4L117.8 146.7L119.2 147L120.8 147.3L122.2 147.6L123.8 147.9L125.2 148.1L126.8 148.3L128.2 148.5L129.8 148.7L131.2 148.8L132.8 148.9L134.2 149L135.8 149.1L137.2 149.1L138.8 149.1L140.2 149.1L141.8 149.1L143.2 149.1L144.8 149.1L146.2 149L147.8 148.9L149.2 148.8L150.8 148.7L152.2 148.6L153.8 148.5L155.2 148.3L156.8 148.2L158.2 148L159.8 147.8L161.2 147.5L162.8 147.3L164.2 147.1L165.8 146.9L167.2 146.7L168.8 146.6L170.2 146.4L171.8 146.2L173.2 146L174.8 145.8L176.2 145.5L177.8 145.3L179.2 145L180.8 144.6L182.2 144.3L183.8 143.9L185.2 143.5L186.8 142.9L188.2 142.3L189.8 141.5L191.2 140.8L192.8 140.2L194.2 139.6L195.8 139L197.2 138.4L198.8 137.9L200.2 137.4L201.8 137L203.2 136.6L204.8 136.2L206.2 135.9L207.8 135.6L209.2 135.4L210.8 135.1L212.2 134.8L213.8 134.5L215.2 134.3L216.8 134.1L218.2 133.9L219.8 133.8L221.2 133.7L222.8 133.7L224.2 133.7L225.8 133.8L227.2 133.8L228.8 133.8L230.2 133.8L231.8 133.6L233.2 133.5L234.8 133.3L236.2 133L237.8 132.8L239.2 132.5L240.8 132.1L242.2 131.8L243.8 131.4L245.2 131.1L246.8 130.8L248.2 130.4L249.8 130.1L251.2 129.9L252.8 129.6L254.2 129.4L255.8 129.2L257.2 129L258.8 128.8L260.2 128.6L261.8 128.5L263.2 128.4L264.8 128.3L266.2 128.4L267.8 128.5L269.2 128.6L270.8 128.7L272.2 128.8L273.8 129L275.2 129.2L276.8 129.6L278.2 130L279.8 130.6L281.2 131.1L282.8 131.8L284.2 132.4L285.8 133.1L287.2 133.8L288.8 134.5L290.2 135.3L291.8 136.1L293.2 136.9L294.8 137.8L296.2 138.6L297.8 139.5L299.2 140.4L300.8 141.3L302.2 142.2L303.8 143.2L305.2 144.1L306.8 144.9L308.2 145.7L309.8 146.5L311.2 147.2L312.8 147.8L314.2 148.3L315.8 148.8L317.2 149.3L318.8 150L320.2 150.8L321.8 151.7L323.2 152.6L324.8 153.4L326.2 154.3L327.8 155.2L329.2 156L330.8 156.6L332.2 157.1L333.8 157.6L335.2 157.9L336.8 158.1L338.2 158.3L339.8 158.3L341.2 158.4L342.8 158.5L344.2 158.5L345.8 158.6L347.2 158.6L348.8 158.7L350.2 158.8L351.8 158.8L353.2 158.9L354.8 158.9L356.2 158.9L357.8 159L359.2 159L360.8 159L362.2 159L363.8 159L365.2 159L366.8 159.1L368.2 159.1L369.8 159.1L371.2 159.1L372.8 159.1L374.2 159.2L375.8 159.2L377.2 159.2L378.8 159.2L380.2 159.2L381.8 159.3L383.2 159.3L384.8 159.3L386.2 159.4L387.8 159.5L389.2 159.6L390.8 159.6L392.2 159.7L393.8 159.8L395.2 159.8L396.8 159.9L398.2 160L399.8 160L401.2 160.1L402.8 160.2L404.2 160.2L405.8 160.3L407.2 160.4L408.8 160.6L410.2 160.7L411.8 160.9L413.2 161.1L414.8 161.2L416.2 161.4L417.8 161.6L419.2 161.8L420.8 162L422.2 162.1L423.8 162.2L425.2 162.4L426.8 162.5L428.2 162.6L429.8 162.7L431.2 162.9L432.8 163L434.2 163.1L435.8 163.2L437.2 163.3L438.8 163.4L440.2 163.5L441.8 163.6L443.2 163.6L444.8 163.7L446.2 163.8L447.8 163.9L449.2 163.9L450.8 164L452.2 164.1L453.8 164.2L455.2 164.3L456.8 164.4L458.2 164.5L459.8 164.6L461.2 164.6L462.8 164.7L464.2 164.8L465.8 164.9L467.2 165L468.8 165L470.2 165.1L471.8 165.1L473.2 165.1L474.8 165.2L476.2 165.3L477.8 165.3L479.2 165.4L480.8 165.5L482.2 165.5L483.8 165.6L485.2 165.7L486.8 165.7L488.2 165.8L489.8 165.9L491.2 166L492.8 166L494.2 166.1L495.8 166.2L497.2 166.3L498.8 166.4L500.2 166.5L501.8 166.6L503.2 166.6L504.8 166.7L506.2 166.8L507.8 166.8L509.2 166.8L510.8 166.9L512.2 166.9L513.8 167L515.2 167L516.8 167L518.2 166.9L519.8 166.8L521.2 166.8L522.8 166.7L524.2 166.6L525.8 166.4L527.2 166.3L528.8 166.2L530.2 166L531.8 165.9L533.2 165.7L534.8 165.5L536.2 165.3L537.8 165.1L539.2 164.9L540.8 164.7L542.2 164.5L543.8 164.3L545.2 164.2L546.8 164L548.2 163.8L549.8 163.7L551.2 163.6L552.8 163.4L554.2 163.3L555.8 163.1L557.2 163L558.8 162.8L560.2 162.7L561.8 162.6L563.2 162.4L564.8 162.3L566.2 162.2L567.8 162.1L569.2 162L570.8 162L572.2 161.9L573.8 161.9L575.2 161.8L576.8 161.9L578.2 161.9L579.8 162L581.2 162L582.8 162.1L584.2 162.2L585.8 162.3L587.2 162.4L588.8 162.5L590.2 162.6L591.8 162.6L593.2 162.7L594.8 162.8L596.2 162.9L597.8 163L599.2 163L600.8 163.1L602.2 163.2L603.8 163.2L605.2 163.3L606.8 163.3L608.2 163.4L609.8 163.5L611.2 163.6L612.8 163.7L614.2 163.8L615.8 163.9L617.2 164.1L618.8 164.2L620.2 164.4L621.8 164.6L623.2 164.8L624.8 165L626.2 165.2L627.8 165.3L629.2 165.5L630.8 165.8L632.2 166L633.8 166.2L635.2 166.4L636.8 166.6L638.2 166.9L639.8 167.1L641.2 167.3L642.8 167.4L644.2 167.6L645.8 167.7L647.2 167.9L648.8 168L650.2 168.2L651.8 168.3L653.2 168.5L654.8 168.6L656.2 168.8L657.8 168.9L659.2 169.1L660.8 169.3L662.2 169.4L663.8 169.6L665.2 169.8L666.8 169.9L668.2 170.1L669.8 170.2L671.2 170.4L672.8 170.6L674.2 170.7L675.8 170.9L677.2 171L678.8 171.2L680.2 171.3L681.8 171.5L683.2 171.7L684.8 171.8L686.2 171.9L687.8 172.1L689.2 172.2L690.8 172.3L692.2 172.5L693.8 172.6L695.2 172.7L696.8 172.8L698.2 173L699.8 173.1L701.2 173.2L702.8 173.3L704.2 173.4L705.8 173.5L707.2 173.6L708.8 173.7L710.2 173.8L711.8 173.9L713.2 174L714.8 174.1L716.2 174.1L717.8 174.2L719.2 174.3L720.8 174.4L722.2 174.5L723.8 174.6L725.2 174.7L726.8 174.8L728.2 174.9L729.8 174.9L731.2 175L732.8 175L734.2 175.1L735.8 175.1L737.2 175.1L738.8 175.1L740.2 175.1L741.8 175.1L743.2 175.1L744.8 175.2L746.2 175.3L747.8 175.4L749.2 175.5L750.8 175.6L752.2 175.8L753.8 176L755.2 176.2L756.8 176.3L758.2 176.4L759.8 176.6L761.2 176.7L762.8 176.9L764.2 177.1L765.8 177.4L767.2 177.7L768.8 178.1L770.2 178.5L771.8 178.9L773.2 179.3L774.8 179.7L776.2 180.1L777.8 180.4L779.2 180.9L780.8 181.4L782.2 182L783.8 182.6L785.2 183.3L786.8 184L788.2 184.7L789.8 185.5L791.2 186.2L792.8 186.9L794.2 187.6L795.8 188.3L797.2 189L798.8 189.6L800.2 190.3L801.8 191L803.2 191.6L804.8 192.1L806.2 192.6L807.8 193L809.2 193.4L810.8 193.6L812.2 193.8L813.8 193.8L815.2 193.8L816.8 193.7L818.2 193.5L819.8 193.2L821.2 192.9L822.8 192.5L824.2 192L825.8 191.5L827.2 191L828.8 190.3L830.2 189.6L831.8 188.8L833.2 188L834.8 187.2L836.2 186.5L837.8 185.7L839.2 185L840.8 184.2L842.2 183.4L843.8 182.6L845.2 181.8L846.8 181.1L848.2 180.4L849.8 179.6L851.2 179L852.8 178.3L854.2 177.7L855.8 177.1L857.2 176.5L858.8 175.9L860.2 175.4L861.8 174.9L863.2 174.3L864.8 173.7L866.2 173L867.8 172.3L869.2 171.8L870.8 171.3L872.2 170.9L873.8 170.6L875.2 170.5L876.8 170.3L878.2 170.3L879.8 170.3L881.2 170.3L882.8 170.4L884.2 170.5L885.8 170.7L887.2 170.8L888.8 170.9L890.2 171L891.8 171L893.2 171L894.8 170.9L896.2 170.7L897.8 170.5L899.2 170.3L900.8 169.9L902.2 169.5L903.8 169.1L905.2 168.6L906.8 168.1L908.2 167.6L909.8 167L911.2 166.5L912.8 166L914.2 165.6L915.8 165.2L917.2 164.7L918.8 164.2L920.2 163.5L921.8 162.8L923.2 162.1L924.8 161.4L926.2 160.7L927.8 160.1L929.2 159.5L930.8 158.9L932.2 158.4L933.8 158L935.2 157.6L936.8 157.2L938.2 156.8L939.8 156.4L941.2 156.1L942.8 155.8L944.2 155.5L945.8 155.3L947.2 155.1L948.8 155L950.2 155L951.8 155.1L953.2 155.2L954.8 155.3L956.2 155.4L957.8 155.5L959.2 155.6L960.8 155.8L962.2 156L963.8 156.1L965.2 156.3L966.8 156.6L968.2 156.9L969.8 157.2L971.2 157.5L972.8 157.8L974.2 158.1L975.8 158.5L977.2 158.8L978.8 159.1L980.2 159.4L981.8 159.6L983.2 159.8L984.8 160L986.2 160.2L987.8 160.4L989.2 160.6L990.8 160.7L992.2 160.9L993.8 161L995.2 161.1L996.8 161.2L998.2 161.2L999.8 161.2L1001.2 161.2L1002.8 161.1L1004.2 161L1005.8 160.9L1007.2 160.9L1008.8 160.8L1010.2 160.8L1011.8 160.8L1013.2 160.9L1014.8 161.3L1016.2 161.8L1017.8 162.5L1019.2 163.2L1020.8 163.8L1022.2 164.3L1023.8 164.7L1025.2 164.8L1026.8 164.3L1028.2 163.4L1029.8 162.1L1031.2 161.1L1032.8 160.5L1034.2 160.2L1035.8 160.3L1037.2 160.6L1038.8 161.1L1040.2 161.9L1041.8 163L1043.2 164.1L1044.8 165.4L1046.2 166.9L1047.8 168.4L1049.2 170.1L1050.8 171.9L1052.2 173.9L1053.8 175.9L1055.2 177.8L1056.8 179.5L1058.2 181L1059.8 182.3L1061.2 183.6L1062.8 184.9L1064.2 186.1L1065.8 187.3L1067.2 188.3L1068.8 189L1070.2 189.4L1071.8 189.6L1073.2 189.8L1074.8 190.1L1076.2 190.4L1077.8 190.9L1079.2 191.2L1080.8 191.3L1082.2 191.3L1083.8 191.1L1084.9 190.9L1085.6 190.8L1086 190.8L1088 200zM249.2 139.8L249.2 128.2L253.5 128.2L253.5 124.5L255.6 124.5L255.6 120.3L256.1 118.1L256.5 120.3L257.8 120.3L257.8 118.6L259.1 118.6L259.1 114.3L259.8 112.2L260.6 111.3L261.2 111.3L261.4 107.5L262 106.2L262.6 107.5L262.8 111.3L263.4 111.3L264.2 112.2L264.9 114.3L264.9 118.6L266.2 118.6L266.2 120.3L267.5 120.3L267.9 118.1L268.4 120.3L268.4 124.5L270.5 124.5L270.5 128.2L274.8 128.2L274.8 139.8zM204.2 138.1L204.2 122.1L201.6 121.1L201.6 111.1L204.2 110.1L204.3 98.1L204.7 98.1L204.7 84.1L205.3 84.1L205.3 98.1L205.7 98.1L205.8 110.1L208.4 111.1L208.4 121.1L205.8 122.1L205.8 138.1zM0 200L0 172L.4 171.8L1.1 171.4L2.2 170.9L3.8 170.2L5.2 169.6L6.8 168.9L8.2 168.2L9.8 167.6L11.2 167L12.8 166.5L14.2 166.1L15.8 165.8L17.2 165.4L18.8 165.1L20.2 164.8L21.8 164.5L23.2 164.1L24.8 163.6L26.2 163L27.8 162.3L29.2 161.5L30.8 160.6L32.2 159.7L33.8 158.6L35.2 157.6L36.8 156.5L38.2 155.5L39.8 154.4L41.2 153.3L42.8 152.2L44.2 151.1L45.8 150L47.2 148.9L48.8 147.9L50.2 146.9L51.8 146L53.2 145.2L54.8 144.5L56.2 143.8L57.8 143.3L59.2 142.9L60.8 142.5L62.2 142.3L63.8 142.1L65.2 142L66.8 141.8L68.2 141.6L69.8 141.4L71.2 141.3L72.8 141.1L74.2 140.9L75.8 140.7L77.2 140.6L78.8 140.5L80.2 140.4L81.8 140.3L83.2 140.2L84.8 140L86.2 139.7L87.8 139.4L89.2 139L90.8 138.8L92.2 138.6L93.8 138.5L95.2 138.4L96.8 138.3L98.2 138.3L99.8 138.3L101.2 138.3L102.8 138.3L104.2 138.3L105.8 138.4L107.2 138.5L108.8 138.6L110.2 138.7L111.8 138.9L113.2 139.2L114.8 139.4L116.2 139.7L117.8 140L119.2 140.4L120.8 140.7L122.2 141L123.8 141.4L125.2 141.8L126.8 142.2L128.2 142.7L129.8 143.3L131.2 143.8L132.8 144.4L134.2 145L135.8 145.7L137.2 146.4L138.8 147L140.2 147.7L141.8 148.3L143.2 148.9L144.8 149.4L146.2 150L147.8 150.5L149.2 151L150.8 151.5L152.2 152L153.8 152.6L155.2 153.1L156.8 153.7L158.2 154.2L159.8 154.7L161.2 155.2L162.8 155.6L164.2 156.1L165.8 156.6L167.2 157.1L168.8 157.6L170.2 158.1L171.8 158.6L173.2 159.2L174.8 159.7L176.2 160.3L177.8 160.9L179.2 161.5L180.8 162L182.2 162.6L183.8 163.2L185.2 163.8L186.8 164.4L188.2 164.9L189.8 165.5L191.2 166.1L192.8 166.6L194.2 167.1L195.8 167.6L197.2 168.1L198.8 168.6L200.2 169.1L201.8 169.6L203.2 170.1L204.8 170.6L206.2 171L207.8 171.4L208.9 171.7L209.6 171.9L210 172L214 200zM68 142.5L71 135.5L86 135.5L86 133.5L92 133.5L92 127.5L96 127.5L96 133.5L101 133.5L101 135.5L111 135.5L114 143.5z"/>' +
    '<path class="town" d="M150 200L150 198.2L159 198.2L159 193.6L161.1 193.6L161.1 191L164.7 191L164.7 193.6L173 193.6L173 188.1L184 188.1L184 182.5L193 182.5L193 179.7L195.3 179.7L195.3 177.1L198.9 177.1L198.9 179.7L204 179.7L204 176.5L213 176.5L213 177L220 177L220 174.1L222.9 174.1L222.9 171.5L226.5 171.5L226.5 174.1L231 174.1L231 179.9L242 179.9L242 178L246.8 178L246.8 175.4L250.4 175.4L250.4 178L256 178L256 177.4L263 177.4L263 180.9L267.1 180.9L267.1 178.3L270.7 178.3L270.7 180.9L274 180.9L274 178.6L285 178.6L285 181.3L289.7 181.3L289.7 178.7L293.3 178.7L293.3 181.3L299 181.3L299 181.2L308 181.2L308 182.1L315 182.1L315 178.5L320.2 178.5L320.2 175.9L323.8 175.9L323.8 178.5L329 178.5L329 179.3L335 179.3L335 176.7L338.6 176.7L338.6 179.3L343 179.3L343 181L350 181L350 181.1L359 181.1L359 181.1L365.5 181.1L365.5 178.5L369.1 178.5L369.1 181.1L373 181.1L373 178.6L376 178.6L376 176L379.6 176L379.6 178.6L384 178.6L384 180.5L391 180.5L391 177.8L402 177.8L402 180.4L411 180.4L411 177.1L420 177.1L420 178.1L427 178.1L427 176.8L434 176.8L434 174.8L445 174.8L445 176L452 176L452 173.4L463 173.4L463 174.3L477 174.3L477 175.9L484 175.9L484 176.6L493 176.6L493 180.5L497.9 180.5L497.9 177.9L501.5 177.9L501.5 180.5L504 180.5L504 176.8L507.4 176.8L507.4 174.2L511 174.2L511 176.8L515 176.8L515 176L517.9 176L517.9 173.4L521.5 173.4L521.5 176L526 176L526 175.8L533 175.8L533 176.8L542 176.8L542 174.6L551 174.6L551 174.6L558 174.6L558 172.6L567 172.6L567 175.7L576 175.7L576 174.6L578.2 174.6L578.2 172L581.8 172L581.8 174.6L590 174.6L590 177L595 177L595 174.4L598.6 174.4L598.6 177L601 177L601 176.3L606 176.3L606 173.7L609.6 173.7L609.6 176.3L615 176.3L615 175.8L624 175.8L624 178.1L633 178.1L633 177.2L635.2 177.2L635.2 174.6L638.8 174.6L638.8 177.2L647 177.2L647 181.7L658 181.7L658 181.1L667 181.1L667 183.5L671.8 183.5L671.8 180.9L675.4 180.9L675.4 183.5L678 183.5L678 173.2L685 173.2L685 179.4L699 179.4L699 182.1L706 182.1L706 183.4L713 183.4L713 177.3L722 177.3L722 180.9L736 180.9L736 178.7L750 178.7L750 182.9L753.5 182.9L753.5 180.3L757.1 180.3L757.1 182.9L761 182.9L761 178.8L772 178.8L772 181.7L779 181.7L779 182.9L788 182.9L788 180.6L790.5 180.6L790.5 178L794.1 178L794.1 180.6L799 180.6L799 178.2L813 178.2L813 182L820.5 182L820.5 179.4L824.1 179.4L824.1 182L827 182L827 179L834 179L834 184L845 184L845 182.1L859 182.1L859 181.1L868 181.1L868 184L879 184L879 176.9L881.5 176.9L881.5 174.3L885.1 174.3L885.1 176.9L893 176.9L893 172.8L900 172.8L900 183.7L903.1 183.7L903.1 181.1L906.7 181.1L906.7 183.7L911 183.7L911 178.2L918 178.2L918 175.4L921.6 175.4L921.6 172.8L925.2 172.8L925.2 175.4L929 175.4L929 182.7L943 182.7L943 179L950.8 179L950.8 176.4L954.4 176.4L954.4 179L957 179L957 185.8L964 185.8L964 184.8L968.6 184.8L968.6 182.2L972.2 182.2L972.2 184.8L975 184.8L975 185.8L989 185.8L989 184.5L998 184.5L998 185L1012 185L1012 185.1L1021 185.1L1021 185.6L1030 185.6L1030 185.2L1039 185.2L1039 185.4L1050 185.4L1050 184.3L1057 184.3L1057 184.4L1064 184.4L1064 184.7L1071 184.7L1071 184.1L1085 184.1L1085 184.8L1088 184.8L1088 200zM292.8 200L292.8 195.2L296 192.8L297.3 188.8L298.6 188L298.8 164.8L297.3 162.4L297.3 160.8L298.7 160L298.9 157.6L299.2 154.4L300.1 152.8L300.8 154.1L303.5 153.4L303.5 154.1L301 155.5L301.2 160L302.7 160.8L302.7 162.4L301.2 164.8L301.4 188L302.7 188.8L304 192.8L307.2 195.2L307.2 200zM331.2 200L331.2 121L358.2 121L358.6 121.1L359.2 121.5L360.2 122.1L361.5 122.8L362.7 123.5L363.7 124.3L364.6 125L365.3 125.7L366 126.4L366.6 127.2L367.2 127.9L367.8 128.6L368.3 129.4L368.7 130.1L369.2 130.8L369.6 131.6L370 132.3L370.3 133L370.7 133.8L371.1 134.5L371.5 135.2L371.8 136L372.1 136.7L372.4 137.4L372.7 138.2L372.9 138.9L373.2 139.6L373.5 140.4L373.8 141.2L374.1 142.1L374.5 143.1L374.9 144.2L375.3 145.3L375.6 146.4L375.9 147.5L376.2 148.6L376.5 149.8L376.7 151.1L376.9 152.4L377.1 153.9L377.3 155.4L377.5 156.8L377.7 158.3L377.8 159.7L378 161.6L378.1 163.8L378.3 166.3L378.4 169.3L378.5 173.1L378.5 177.9L378.6 183.5L378.6 190.1L378.6 195.1L378.6 198.4L378.6 200zM313.6 200L313.6 179.5L332.8 179.5L332.8 200zM407.4 200L407.4 161.5L407.8 148.6L408.4 137.5L409.2 129L410 123.8L410.3 121.7L409.8 120L409.8 118.3L410.6 116.5L411 114.4L411.4 114.4L411.8 116.5L412.6 118.3L412.6 120L412.1 121.7L412.4 123.8L413.2 129L414 137.5L414.6 148.6L415 161.5L415 200zM411.4 200L411.4 159.7L411.8 146.2L412.4 134.6L413.2 125.6L414 120.3L414.3 118L413.8 116.2L413.8 114.4L414.6 112.6L415 110.4L415.4 110.4L415.8 112.6L416.6 114.4L416.6 116.2L416.1 118L416.4 120.3L417.2 125.6L418 134.6L418.6 146.2L419 159.7L419 200zM460.2 200L460.2 161.5L460.6 148.6L461.2 137.5L462 129L462.8 123.8L463.1 121.7L462.6 120L462.6 118.3L463.4 116.5L463.8 114.4L464.2 114.4L464.6 116.5L465.4 118.3L465.4 120L464.9 121.7L465.2 123.8L466 129L466.8 137.5L467.4 148.6L467.8 161.5L467.8 200zM464.2 200L464.2 164.7L464.6 153L465.2 142.8L466 134.9L466.8 130.2L467.1 128.3L466.6 126.7L466.6 125.1L467.4 123.6L467.8 121.6L468.2 121.6L468.6 123.6L469.4 125.1L469.4 126.7L468.9 128.3L469.2 130.2L470 134.9L470.8 142.8L471.4 153L471.8 164.7L471.8 200zM422.3 200L422.3 134.4L422.6 121.6L423.4 111.2L424.5 104L425.4 100L425.8 98.4L424.5 95.6L425 94.4L426.1 94.1L426.5 92L427.1 92L427.5 94.1L428.6 94.4L429.1 95.6L427.8 98.4L428.2 100L429.1 104L430.2 111.2L431 121.6L431.3 134.4L431.3 200zM448.7 200L448.7 134.4L449 121.6L449.8 111.2L450.9 104L451.8 100L452.2 98.4L450.9 95.6L451.4 94.4L452.5 94.1L452.9 92L453.5 92L453.9 94.1L455 94.4L455.5 95.6L454.2 98.4L454.6 100L455.5 104L456.6 111.2L457.4 121.6L457.7 134.4L457.7 200zM432.3 200L432.3 183.2L432.3 149.6L432.4 128.8L432.7 120.8L433 113.2L433.5 106L434 99.4L434.6 93.4L435.3 88.4L436 84.4L436.7 81.2L437.3 78.8L437.9 77.1L438.2 76.1L438.4 75.6L438.4 70.8L434.6 70.8L434.6 67.4L438.4 67.4L438.4 62L441.6 62L441.6 67.4L445.4 67.4L445.4 70.8L441.6 70.8L441.6 75.6L441.8 76.1L442.1 77.1L442.7 78.8L443.3 81.2L444 84.4L444.7 88.4L445.4 93.4L446 99.4L446.5 106L447 113.2L447.3 120.8L447.6 128.8L447.7 149.6L447.7 183.2L447.7 200zM406.4 200L406.4 176L408.8 164.8L419.2 160L420.8 152L430.4 140.8L449.6 140.8L459.2 152L464 160L472.8 164.8L476 174.4L480 176L480 200zM624.6 200L624.6 136L624.6 129.8L624.9 124.2L625.3 118.7L625.8 113.4L626.5 108.4L627.4 103.7L628.3 99.4L629.5 95.6L630.7 92.3L632.1 89.5L633.7 87.3L635.4 85.8L637.3 84.8L640 84.5L642.7 84.8L644.6 85.8L646.3 87.3L647.9 89.5L649.3 92.3L650.5 95.6L651.7 99.4L652.6 103.7L653.5 108.4L654.2 113.4L654.7 118.7L655.1 124.2L655.4 129.8L655.4 136L655.4 200zM698.4 200L698.4 89.6L725.6 89.6L725.6 200zM698.4 89.6L698.4 76.8L699.8 76.8L699.8 89.6zM707.2 89.6L707.2 76.8L708.6 76.8L708.6 89.6zM715.4 89.6L715.4 76.8L716.8 76.8L716.8 89.6zM724.2 89.6L724.2 76.8L725.6 76.8L725.6 89.6zM698.4 78.2L698.4 76.8L725.6 76.8L725.6 78.2zM698.4 84.4L698.4 83.4L725.6 83.4L725.6 84.4zM704 89.6L704 85.6L720 85.6L720 89.6zM743.8 200L743.8 80L745.4 80L745.4 76.8L768.6 76.8L768.6 80L770.2 80L770.2 200zM830.4 200L830.4 116.8L839.2 116.8L839.2 107.2L848.8 107.2L848.8 200zM922 200L922 112L940.4 115.2L940.4 200zM987.2 200L988.3 85.7L988 85.7L988 84L994 84L994 85.7L993.7 85.7L994.8 200zM1014.2 200L1015.3 85.7L1015 85.7L1015 84L1021 84L1021 85.7L1020.7 85.7L1021.8 200zM1041.2 200L1042.3 85.7L1042 85.7L1042 84L1048 84L1048 85.7L1047.7 85.7L1048.8 200zM979.7 200L979.7 165.2L984.4 165.2L984.4 157.1L1051.6 157.1L1051.6 165.2L1056.3 165.2L1056.3 200z"/>' +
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
