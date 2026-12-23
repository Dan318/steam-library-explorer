export const theme = `

.le-native .le-shell{height:100%;max-height:calc(100vh - 38px);box-sizing:border-box;width:100%}
dialog.le-dialog{position:fixed;inset:0;margin:auto;padding:0;border:1px solid #53667c;box-sizing:border-box;width:min(1160px,90vw);height:min(880px,88vh);min-width:min(420px,94vw);min-height:min(340px,94vh);max-width:96vw;max-height:96vh;overflow:hidden;resize:both;background:#171f2b;color:#cee2f5;text-align:left;white-space:normal;letter-spacing:normal;text-transform:none;cursor:default;-webkit-app-region:no-drag;pointer-events:auto;box-shadow:0 12px 60px #000b}
dialog.le-dialog[open]{display:flex;flex-direction:column}
dialog.le-dialog.le-large{width:96vw!important;height:96vh!important;resize:none}
.le-dialog .le-frame button:first-child:hover{background:#3d546e}
.le-dialog .le-frame button{font:18px "Segoe UI"}
dialog.le-dialog::backdrop{background:#080e18a8}
.le-dialog .le-shell{flex:1;min-height:0;max-height:none;box-sizing:border-box;width:100%;user-select:text}
.le-dialog .le-frame{display:flex;justify-content:flex-end;height:30px}
.le-frame button{border:0;background:transparent;color:#bfd0de;width:44px;cursor:pointer}
.le-frame button:hover{background:#bd343c;color:white}
.le-dialog .le-foot{padding:4px 20px;text-align:right;font:12px "Segoe UI";color:#92a7b9}
.le-dialog::-webkit-resizer{background:linear-gradient(135deg,transparent 45%,#85b9da 46% 52%,transparent 53% 63%,#85b9da 64% 70%,transparent 71%)}
.le-shell{container-type:inline-size;background:radial-gradient(ellipse at 10% 0,#294762,transparent 55%),#171f2b;color:#b8c8d8;font:14px/1.45 "Motiva Sans","Segoe UI",sans-serif;max-height:76vh;overflow:auto;padding:22px;scrollbar-color:#52677b #182331;overflow-wrap:anywhere;text-align:left}
.le-shell>.le-tabs{margin-top:16px}
.le-chat{background:linear-gradient(125deg,#243c54,#172532);padding:20px;margin-top:14px;border:1px solid #39536d;border-radius:6px}
.le-chat textarea{display:block;width:100%;margin:12px 0;padding:14px;box-sizing:border-box;resize:vertical;user-select:text;cursor:text;border:1px solid #435e79;border-radius:4px;background:#101b26;color:#edf6ff;font:15px/1.5 "Segoe UI"}
.le-chat textarea:focus{outline:1px solid #66c0f4}
.le-chat textarea::placeholder{color:#93abc0}
.le-chat button:not(:disabled):first-of-type{background:linear-gradient(120deg,#128fc9,#1462bf)}
.le-chat button{margin:4px 0}
.le-chat label{cursor:pointer}
.le-shell header,.le-stats,.le-tabs,.le-tools,.le-tags,.le-progress{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.le-shell header,.le-progress{justify-content:space-between}
.le-shell h2,.le-shell h3{color:#fff;font-weight:500;line-height:1.2;margin:16px 0 12px;font-size:21px}
.le-shell header h2{font-size:27px;margin:3px 0}
.le-kicker{font-size:11px;font-weight:600;letter-spacing:2px;color:#67cdff}
.le-stats{gap:7px 22px;margin:14px 0 22px;color:#adbed1}
.le-stats b{color:#fff;font-size:16px;font-weight:500}
.le-shell button,.le-shell input{font:inherit;border:none;border-radius:3px;background:#34475b;color:#deedfa;padding:7px 12px;cursor:pointer}
.le-shell button:hover,.le-shell button[aria-pressed=true]{background:linear-gradient(115deg,#169ddd,#1564c5);color:white}
.le-shell input:not([type=checkbox]){background:#121c27;box-shadow:inset 0 1px 3px #0006;cursor:text;max-width:100%;box-sizing:border-box}
.le-shell input::placeholder{color:#93a6b8}
.le-tools{margin:12px 0 16px;gap:10px;font-size:13px}
.le-tools button{margin-left:auto}
.le-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;align-items:start}
.le-grid>p{grid-column:1/-1}
.le-grid article{background:linear-gradient(135deg,#324961,#202e40 85%);box-shadow:0 4px 12px #0005;border-radius:5px;overflow:hidden;transition:box-shadow .16s}
.le-grid article:hover{box-shadow:0 0 0 1px #66c0f4,0 6px 16px #0006}
.le-top,.le-row{display:flex;gap:14px;align-items:flex-start}
.le-art{flex:none;width:42%;aspect-ratio:2/3;position:relative;background:linear-gradient(140deg,#386382,#152334);display:grid;place-items:center;box-shadow:0 3px 12px #0005;color:#96d6ff;font-size:36px}
.le-art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.le-info{padding:14px 10px 0 0;min-width:0}
.le-info small{color:#bbcadb}
.le-info .le-green{color:#b4dc69}
.le-shell h3{font-size:18px;margin:8px 0 12px}
.le-tags{gap:4px}
.le-tags span{background:#18273899;color:#a6d9fc;font-size:12px;padding:2px 6px;border-radius:2px}
.le-body{padding:14px}
.le-why{min-height:3em;color:#e1ebf5;font-size:13px}
.le-progress{font-size:12px;color:#b4c9de;margin:10px 0;max-width:450px}
.le-progress>div{width:100%;background:#101a24;height:5px;border-radius:4px;overflow:hidden}
.le-progress i{display:block;height:100%;background:linear-gradient(90deg,#1476cc,#59caff)}
.le-shell summary{cursor:pointer;color:#86cafa;font-size:13px}
.le-shell summary:hover{color:white!important}
.le-meta{padding:11px 0;border-bottom:1px solid #ffffff17}
.le-meta summary{color:#afc3d6}
.le-row{padding:10px;background:#253446;margin-bottom:4px;border-radius:3px;font-size:13px}
.le-row:hover{background:#30465d}
.le-row strong{font-size:16px;color:#fff}
.le-row>div:last-child{flex:1;min-width:0}
.le-row .le-art{width:78px}
.le-shell button.le-art{padding:0;border-radius:0;overflow:hidden;font-size:36px;color:#96d6ff;background:linear-gradient(140deg,#386382,#152334);box-sizing:border-box}
.le-art img{transition:filter .15s,transform .15s}
.le-art:hover img{filter:brightness(1.13);transform:scale(1.035)}
.le-shell button:focus-visible{outline:2px solid #fff;outline-offset:-3px}
.le-shell button.le-action{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;margin:12px 0;color:white;font-size:15px;text-transform:uppercase;letter-spacing:1px;font-weight:600;box-shadow:0 2px 5px #0003}
.le-shell button.le-play{background:linear-gradient(110deg,#76b322,#549b17)}
.le-shell button.le-install{background:linear-gradient(110deg,#08a5ec,#1165cf)}
.le-shell button.le-action:hover{filter:brightness(1.15)}
.le-shell button:disabled{opacity:.65;cursor:wait}
.le-error{color:#ffcca3;font-size:12px}
@container(max-width:880px){.le-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container(max-width:590px){.le-grid{grid-template-columns:1fr}.le-art{width:32%}.le-shell header h2{font-size:21px}}
`;
