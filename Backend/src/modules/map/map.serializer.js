const { toLatLng } = require("../../common/validation/geo-point.schema");

// CG-14. Whitelisted for guests: no address, description, photo, time, reporter or
// volunteer. A new model field stays private until it is added here.
const toJobPoint = ({ id, status, category, location }) => ({
  id,
  kind: "JOB",
  location: toLatLng(location),
  status,
  category,
});

const toPlacePoint = ({ id, type, location, name, isDemo }) => ({ id, kind: type, location, name, isDemo });

module.exports = { toJobPoint, toPlacePoint };
