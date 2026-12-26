// Sky Event Almanacs Courtesy of Fred Espenak, www.AstroPixels.com
// A selection from the 2027 (Pakistan time) and 2028 (Indian time, +05:30) almanacs.
// Viewing notes are ours. Eclipse visibility was calculated for Faisalabad.

export type SkyEvent = {
  name: string;
  type: "meteor shower" | "eclipse" | "planet";
  date: string; // ISO format with its time zone offset
  visibility: string;
};

const event = (
  date: string,
  type: SkyEvent["type"],
  name: string,
  visibility: string
): SkyEvent => ({ name, type, date: `${date}+05:00`, visibility });

// The 2028 entries keep the almanac's Indian time; the page shows Pakistan time.
const event2028 = (
  date: string,
  type: SkyEvent["type"],
  name: string,
  visibility: string
): SkyEvent => ({ name: `${name} (2028)`, type, date: `2028-${date}+05:30`, visibility });

export const skyEvents: SkyEvent[] = [
  event("2027-01-04T09:00", "meteor shower", "Quadrantid Meteor Shower", "Peak is after sunrise: look before dawn."),
  event("2027-02-11T05:00", "planet", "Jupiter at Opposition", "Jupiter is visible for most of the night."),
  event("2027-02-19T20:00", "planet", "Mars at Opposition", "Look east after sunset."),
  event("2027-02-21T04:13", "eclipse", "Penumbral Lunar Eclipse", "A faint shading of the Moon before dawn."),
  event("2027-04-23T06:00", "meteor shower", "Lyrid Meteor Shower", "Look before dawn. Bright Moon."),
  event("2027-05-05T19:00", "meteor shower", "Eta Aquariid Meteor Shower", "Look before dawn on 6 May."),
  event("2027-07-28T21:00", "meteor shower", "Delta Aquariid Meteor Shower", "Look after midnight."),
  event("2027-08-02T15:07", "eclipse", "Solar Eclipse (total elsewhere)", "Small partial eclipse in Faisalabad later in the afternoon. Use eclipse glasses."),
  event("2027-08-13T13:00", "meteor shower", "Perseid Meteor Shower", "Peak is in daytime: look before dawn."),
  event("2027-10-18T05:00", "planet", "Saturn at Opposition", "Saturn is visible for most of the night."),
  event("2027-10-22T05:00", "meteor shower", "Orionid Meteor Shower", "Look near Orion before dawn."),
  event("2027-11-18T11:00", "meteor shower", "Leonid Meteor Shower", "Look before dawn."),
  event("2027-12-15T01:00", "meteor shower", "Geminid Meteor Shower", "Best around midnight."),
  event("2027-12-23T09:00", "meteor shower", "Ursid Meteor Shower", "Look before dawn."),
  event("2027-03-31T11:00", "planet", "Mars near Jupiter", "Look for the pair after dark."),
  event("2027-05-07T21:00", "planet", "Venus near Saturn", "Low in the east before dawn."),
  event("2027-11-06T06:00", "meteor shower", "Southern Taurid Meteor Shower", "A weak shower, watch at night."),
  event("2027-11-13T05:00", "meteor shower", "Northern Taurid Meteor Shower", "A weak shower, watch at night."),

  event2028("01-04T15:00", "meteor shower", "Quadrantid Meteor Shower", "Look before dawn."),
  event2028("03-12T21:00", "planet", "Jupiter at Opposition", "Jupiter is visible for most of the night."),
  event2028("03-22T18:00", "planet", "Venus at Greatest Elongation", "Bright in the west after sunset."),
  event2028("04-22T13:00", "meteor shower", "Lyrid Meteor Shower", "Look before dawn. Dark sky."),
  event2028("05-05T02:00", "meteor shower", "Eta Aquariid Meteor Shower", "Look before dawn. Some moonlight."),
  event2028("07-06T23:50", "eclipse", "Partial Lunar Eclipse", "Visible from Faisalabad late at night."),
  event2028("07-28T04:00", "meteor shower", "Delta Aquariid Meteor Shower", "Look after midnight."),
  event2028("08-10T22:00", "planet", "Venus at Greatest Elongation", "Bright in the east before dawn."),
  event2028("08-12T20:00", "meteor shower", "Perseid Meteor Shower", "Look before dawn. Some moonlight."),
  event2028("10-21T12:00", "meteor shower", "Orionid Meteor Shower", "Look before dawn. Dark sky."),
  event2028("10-30T23:00", "planet", "Saturn at Opposition", "Saturn is visible for most of the night."),
  event2028("11-17T18:00", "meteor shower", "Leonid Meteor Shower", "Look after midnight. Dark sky."),
  event2028("12-14T07:00", "meteor shower", "Geminid Meteor Shower", "Look before dawn. Dark sky."),
  event2028("12-22T16:00", "meteor shower", "Ursid Meteor Shower", "Look before dawn."),
  event2028("12-31T22:22", "eclipse", "Total Lunar Eclipse", "Visible from Faisalabad on New Year's Eve."),
];