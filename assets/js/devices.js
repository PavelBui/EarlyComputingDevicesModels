/*
 * Registry of devices shown in the gallery (index.html), in chronological order.
 * To add a new device:
 *   1. create devices/<id>/index.html (copy a similar device folder as a template);
 *   2. add its strings (dev.<id>.title / .inventor / .year / .desc) to assets/js/common-strings.js;
 *   3. add an entry below. `credit` is the i18n key of the photo attribution (licence requirement).
 *      `from`/`to` are years for the timeline (negative = BC); `kind` is one of
 *      manual | analog | mechanical | program | theory | electronic (timeline colour);
 *      add a short timeline label `tl.<id>` to common-strings.js.
 */
window.DEVICES = [
  { id: 'antikythera', from: -200, to: -100, kind: 'analog', href: 'devices/antikythera/index.html', image: "Images/Machine_d'AnticythКre.jpg", credit: 'photo.antikythera.credit' },
  { id: 'roman-abacus', from: 1, to: 300, kind: 'manual', href: 'devices/roman-abacus/index.html', image: 'Images/Roman_abacus.jpg' },
  { id: 'suanpan', from: 1300, to: 1400, kind: 'manual', href: 'devices/suanpan/index.html', image: 'Images/abak.jpg' },
  { id: 'napier', from: 1617, to: 1617, kind: 'manual', href: 'devices/napier/index.html', image: 'Images/Napier_Bones.jpg' },
  { id: 'slide-rule', from: 1620, to: 1632, kind: 'analog', href: 'devices/slide-rule/index.html', image: 'Images/Slide_rule.jpg', credit: 'photo.sliderule.credit' },
  { id: 'pascaline', from: 1642, to: 1642, kind: 'mechanical', href: 'devices/pascaline/index.html', image: 'Images/Pascaline.jpg', credit: 'photo.pascaline.credit' },
  { id: 'leibniz', from: 1672, to: 1694, kind: 'mechanical', href: 'devices/leibniz/index.html', image: 'Images/Leibniz_Calculator.jpg', credit: 'photo.leibniz.credit' },
  { id: 'jacquard', from: 1801, to: 1804, kind: 'program', href: 'devices/jacquard/index.html', image: 'Images/Jacquard_loom.jpg', credit: 'photo.jacquard.credit' },
  { id: 'thomas', from: 1820, to: 1851, kind: 'mechanical', href: 'devices/thomas/index.html', image: 'Images/Arithmometer_1860.JPG', credit: 'photo.thomas.credit' },
  { id: 'difference-engine', from: 1822, to: 1849, kind: 'mechanical', href: 'devices/difference-engine/index.html', image: 'Images/Difference_Engine.jpg', credit: 'photo.de.credit' },
  { id: 'analytical-engine', from: 1834, to: 1871, kind: 'program', href: 'devices/analytical-engine/index.html', image: 'Images/Analytical_Engine.jpg', credit: 'photo.ae.credit' },
  { id: 'odhner', from: 1873, to: 1890, kind: 'mechanical', href: 'devices/odhner/index.html', image: 'Images/Odhner.jpg', credit: 'photo.odhner.credit' },
  { id: 'hollerith', from: 1889, to: 1890, kind: 'program', href: 'devices/hollerith/index.html', image: 'Images/Hollerith_tabulator.webp', credit: 'photo.hollerith.credit' },
  { id: 'turing', from: 1936, to: 1936, kind: 'theory', href: 'devices/turing/index.html', image: 'Images/Turing_machine_model.webp', credit: 'photo.turing.credit' },
  { id: 'zuse', from: 1936, to: 1941, kind: 'program', href: 'devices/zuse/index.html', image: 'Images/Zuse_Z1_replica.webp', credit: 'photo.zuse.credit' },
  { id: 'eniac', from: 1943, to: 1945, kind: 'electronic', href: 'devices/eniac/index.html', image: 'Images/ENIAC.jpg', credit: 'photo.eniac.credit' },
  { id: 'edsac', from: 1949, to: 1949, kind: 'electronic', href: 'devices/edsac/index.html', image: 'Images/EDSAC.jpg', credit: 'photo.edsac.credit' }
];
