# UI and UX rules

Every frontend and app follows these, not only this library.

1. **Easier than a field.** Before an input or a select, look for a control that explains itself: segmented choice, option cards, stepper with unit, switch row, chips, date range. Show dependent fields only when they apply, keep the help behind "?", and show one save bar only while something changed.
2. **No native control that cannot be fully styled.** Never `<select>`, date, time, color or number inputs, `<progress>`, `<meter>`, `title` tooltips or browser validation bubbles. Use the custom component.
3. **Accessible.** Every control has a name, works with the keyboard and shows focus. Tab walks a form in order; arrows move inside a group. It works at 360 px wide.
4. **Server rendering first.** What matters for reading and for search engines is in the HTML. Client code only where something truly needs it.
5. **Icons help.** Use them to explain. When the icon says it all, drop the text and keep the accessible name.
6. **Color.** Use accents on kickers, chips, markers, borders and hovers so a view never looks flat. Color never carries meaning alone.
7. **Smooth motion.** Animate `transform` and `opacity`. Every app lets people keep only the minimum, and the system setting is honored.
8. **Feedback.** Hover, focus, press and ripple on what can be pressed. Sounds for events, toasts, alerts and windows, on by default at medium volume; people can turn them up or off.
9. **Shared plumbing.** Translation, preferences (theme, contrast, motion, sound) and sessions come from the shared packages.
10. **Customizable.** Every effect, sound, animation and measure can be changed or turned off without editing the library.
11. **Windows with identity.** Dialogs, drawers and confirmations have their own entrance, effects and sounds. Dialogs can be moved and resized, stay on screen and work from the keyboard; small screens turn this off.
12. **Performance.** Everything is designed to be fast: client code only where needed, no avoidable work per frame or scroll.
