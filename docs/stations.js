// City centers © GeoNames (CC BY 4.0). See README.md for record links.
(function () {
  "use strict";
  const R = 6371, orbitRadius = R + 500, rad = Math.PI / 180;
  const sites = [[24.68773, 46.72185], [21.49012, 39.18624], [28.39980, 36.57151]];
  const points = [[24, 44], [22, 38], [29, 37]];
  function elevations(i) {
    if (!Number.isInteger(i) || i < 0 || i >= points.length) {
      throw new RangeError("Choose subpoint 0, 1 or 2");
    }
    const [lat, lon] = points[i];
    return sites.map(([a, b]) => {
      // Central angle via haversine, then elevation from local vertical and horizontal distances.
      const h = Math.sin((lat-a)*rad/2)**2 +
        Math.cos(a*rad) * Math.cos(lat*rad) * Math.sin((lon-b)*rad/2)**2;
      const angle = 2 * Math.asin(Math.sqrt(h));
      return Math.atan2(orbitRadius*Math.cos(angle) - R, orbitRadius*Math.sin(angle)) / rad;
    });
  }
  for (const list of [sites, points]) {
    list.forEach(Object.freeze);
    Object.freeze(list);
  }
  window.QStations = Object.freeze({sites, points, elevations});
})();
