/**
 * Jest mock for `react-native-date-picker`.
 *
 * The real module binds to native iOS/Android pickers that are unavailable in
 * the Jest environment. This renders a lightweight placeholder so components
 * that embed the modal picker can be snapshot-tested.
 */
const React = require('react');

const DatePicker = props => React.createElement('DatePicker', props);

module.exports = DatePicker;
module.exports.default = DatePicker;
