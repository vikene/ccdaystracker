const { plugins } = require('pretty-format');

// Jest 29's React printer expects the legacy marker, not React 19's marker.
module.exports = {
  test: value => value?.$$typeof === Symbol.for('react.transitional.element'),
  serialize(value, config, indentation, depth, refs, printer) {
    return plugins.ReactElement.serialize(
      { ...value, $$typeof: Symbol.for('react.element') },
      config,
      indentation,
      depth,
      refs,
      printer,
    );
  },
};