local m = require("millennium")
local function durations()
 local f=io.open(m.get_install_path() .. "/cache.json","rb")
 if not f then return "{}" end
 local raw=f:read(16777217)
 f:close()
 if not raw or #raw>16777216 then return "{}" end
 local json=require("json")
 local out={}
 for id,item in pairs(json.decode(raw)) do
  if tostring(id):match("^%d+$") and type(item)=="table" and not item.notFound and type(item.data)=="table" then
   local h=tonumber(item.data.comp_main)
   if h and h>0 and h<100000 then out[tostring(id)]=h end
  end
 end
 return json.encode(out)
end

---@ffi
---@return string
function localDurations()
 local ok,value=pcall(durations)
 return ok and value or "{}"
end

local u=require("utils")
local fs=require("fs")
local json=require("json")
local job
local function clean()
 if not job then return end
 for _,f in ipairs({"bridge.cjs","input","reply"}) do pcall(fs.remove,job.."/"..f) end
 pcall(fs.remove,job)
 job=nil
end
local function findNode()
 local override=u.getenv("STEAM_EXPLORER_NODE")
 if override and override~="" then return override end
 local standard=(u.getenv("ProgramFiles") or "C:/Program Files").."/nodejs/node.exe"
 if fs.is_file(standard) then return standard end
 for part in (u.getenv("PATH") or ""):gmatch("[^;]+") do
  local path=part:gsub('^"',''):gsub('"$','').."/node.exe"
  if path:match("^%a:[/\\]") and fs.is_file(path) then return path end
 end
end
local function launch(prompt)
 if type(prompt)~="string" or #prompt==0 or #prompt>48000 then return "size" end
 if job then return "busy" end

 local node=findNode()
 local tmp=u.getenv("TEMP")
 local function safe(p)
  return p and p:match("^%a:[/\\]") and not p:find('[%%!&|<>^"\r\n]')
 end
 if not safe(tmp) or not safe(node) or not fs.is_file(node) or not node:lower():match("[/\\]node%.exe$") then return "runtime" end
 local dir=tmp.."/le-"..u.uuid()
 if not fs.create_directory(dir) then return "temp" end
 job=dir
 assert(u.write_file(dir.."/bridge.cjs",m.assets.read("resources/bridge.cjs")))

 assert(u.write_file(dir.."/input",prompt))
 local _,status=u.exec('""'..node..'" "'..dir..'/bridge.cjs" start"')
 if status~=0 then clean() return "runtime" end
 return "ok"
end

---@ffi
---@param prompt string
---@return string
function askCodex(prompt)
 local ok,status=pcall(launch,prompt)
 if not ok then clean() return "setup" end
 return status
end

---@ffi
---@return string
function readCodex()
 if not job then return '{"error":"expired"}' end
 local raw=u.read_file(job.."/reply")
 if raw then
  local ok,data=pcall(json.decode,raw)
  if ok and type(data)=="table" then
   if data.error or data.status=="done" then clean() end
   return raw
  end
 end
 return '{}'
end

---@ffi
---@return string
function resetCodex()
 clean()
 return "ok"
end
return {
 on_load=function() m.ready() end, on_unload=clean,
 patches={{
  file=[[chunk~5ad53110ba\.js$]],
  find=[[\(0,Y\.jsx\)\(GHi,\{\}\),\(0,Y\.jsx\)\(XHi,\{\}\)]],
  transforms={{match=[[\(0,Y\.jsx\)\(GHi,\{\}\),\(0,Y\.jsx\)\(XHi,\{\}\)]],
   replace=[[(0,Y.jsx)(window.__libraryExplorerSlot??=function ExplorerSlot(){const [ready,setReady]=q.useState(!!window.__libraryExplorerButton);q.useEffect(()=>{const update=()=>setReady(!!window.__libraryExplorerButton);window.addEventListener("library-explorer-ready",update);update();return ()=>window.removeEventListener("library-explorer-ready",update)},[]);return ready&&window.__libraryExplorerButton&&!Ze()?(0,Y.jsx)(uc,{toolTipContent:"Steam Library Explorer",direction:"bottom",children:(0,Y.jsx)(window.__libraryExplorerButton,{button:U(o3,rHi),icon:s3})}):null},{}),(0,Y.jsx)(GHi,{}),(0,Y.jsx)(XHi,{})]]}}
 },{
  file=[[chunk~5ad53110ba\.js$]],
  find=[[window\.appStore=m9,window\.appInfoStore=ou;]],
  transforms={{match=[[window\.appInfoStore=ou;]],
   replace=[[window.appInfoStore=ou;window.__leChatHost=()=>({Popup:nd,useBrowser:VL,View:qL});window.__libraryExplorerWishlist=()=>{const store=Uc.Get();return store.BIsLoaded()?store.GetWishlistGamesInUserOrder():null};]]}}
 }}
}
