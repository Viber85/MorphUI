export type FooterAction="download-options"|"refresh"|"crop"|"select"|"back"|"preview"|"add"|"period-prev"|"period-next"|"date-prev"|"date-next";

// The Home touch router handles presses without taking focus from the selected control.
export function FooterButton({action,glyph,label}:{action:FooterAction;glyph:string;label:string}){
 return <button type="button" className="morph-footer-button" tabIndex={-1} data-morph-hint={action}>
  <b>{glyph}</b>{label}
 </button>;
}
