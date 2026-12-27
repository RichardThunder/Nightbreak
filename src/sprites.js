// Body, action and portrait crops use the same anchors in menus and in battle.
// Keep the original atlas intact so updates do not need to re-export old characters.
const firstNewSheet = files.length;
const extraRects = [
  [
    [5, 5, 201, 297],
    [340, 5, 226, 300],
    [675, 5, 194, 276],
    [1010, 5, 255, 259],
    [5, 315, 255, 195],
    [340, 315, 304, 230],
    [675, 315, 318, 240],
    [1010, 315, 266, 293],
    [5, 625, 258, 232],
    [340, 625, 209, 239],
    [675, 625, 305, 198],
    [1010, 625, 263, 209],
    [5, 935, 200, 222],
    [340, 935, 311, 290],
    [675, 935, 208, 276],
    [1010, 935, 325, 85],
  ],
  [
    [5, 5, 224, 290],
    [335, 5, 243, 283],
    [665, 5, 223, 285],
    [995, 5, 238, 288],
    [5, 305, 243, 257],
    [335, 305, 283, 261],
    [665, 305, 283, 260],
    [995, 305, 266, 280],
    [5, 605, 220, 223],
    [335, 605, 289, 262],
    [665, 605, 320, 247],
    [995, 605, 217, 229],
    [5, 905, 253, 262],
    [335, 905, 261, 269],
    [665, 905, 265, 255],
    [995, 905, 309, 123],
  ],
  [
    [5, 5, 244, 301],
    [326, 5, 311, 239],
    [647, 5, 248, 261],
    [968, 5, 236, 303],
    [5, 318, 287, 203],
    [326, 318, 301, 201],
    [647, 318, 254, 295],
    [968, 318, 263, 222],
    [5, 631, 256, 238],
    [326, 631, 299, 153],
    [647, 631, 284, 249],
    [968, 631, 258, 254],
    [5, 944, 294, 214],
    [326, 944, 227, 173],
    [647, 944, 220, 279],
    [968, 944, 287, 224],
  ],
];
const bodyHeight = [
  [
    233, 231, 221, 210, 157, 192, 194, 249, 181, 190, 154, 168, 173, 226, 217, 68, 238, 193, 213, 250, 151,
    162, 247, 181,
  ],
  [
    172, 167, 168, 171, 139, 145, 151, 174, 132, 147, 128, 134, 136, 157, 153, 75, 135, 95, 148, 162, 116,
    112, 171, 131,
  ],
];
const bodyAnchor = [
  [
    0.5, 0.49, 0.4, 0.39, 0.45, 0.36, 0.33, 0.41, 0.52, 0.53, 0.42, 0.46, 0.48, 0.35, 0.55, 0.49, 0.49, 0.38,
    0.43, 0.4, 0.35, 0.46, 0.48, 0.4,
  ],
  [
    0.61, 0.58, 0.6, 0.59, 0.56, 0.47, 0.46, 0.51, 0.51, 0.43, 0.43, 0.62, 0.56, 0.56, 0.53, 0.49, 0.51, 0.52,
    0.48, 0.46, 0.42, 0.48, 0.61, 0.54,
  ],
];
function castSprite(id, pose, x, y, dir, size, flash) {
  const who = id - 11;
  const j =
    pose >= 24
      ? 16 + pose - 24
      : pose < 16
        ? pose
        : (who ? [0, 1, 0, 2, 17, 10, 9, 22] : [0, 1, 0, 2, 8, 10, 9, 13])[pose - 16];
  const k = j >= 16 ? 2 : who;
  const [u, v, w, h] = extraRects[k][j >= 16 ? j - 16 + who * 8 : j];
  const height = bodyHeight[who][j] * size,
    width = (height * w) / h;
  const drawBody = () =>
    g.drawImage(pic[firstNewSheet + k], u, v, w, h, -width * bodyAnchor[who][j], -height, width, height);
  g.save();
  g.translate(x, y);
  g.scale(dir, 1);
  drawBody();
  if (flash && !soft()) {
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha *= 0.52;
    drawBody();
  }
  g.restore();
}
function castHead(id, x, y, w, h, dir) {
  const i = id - 11,
    [u, v, b, d] = extraRects[i][0];
  const height = i ? 135 : 107,
    width = Math.min(b, (height * w) / h);
  const x0 = clamp(b * (i ? 0.69 : 0.56) - width / 2, 0, b - width);
  g.save();
  g.translate(x, y);
  g.scale(dir, 1);
  g.drawImage(pic[firstNewSheet + i], u + x0, v + 2, width, height, -w / 2, -h / 2, w, h);
  g.restore();
}
