"""gem.py OUT PROMPT REF [REF...] : reference-based Gemini image edit (key from env, never printed)"""
import os,sys,base64,json,urllib.request,time
k=os.environ["GEMINI_API_KEY"];out,prompt,refs=sys.argv[1],sys.argv[2],sys.argv[3:]
model=os.environ.get("GM","gemini-2.5-flash-image")
parts=[{"inline_data":{"mime_type":"image/png","data":base64.b64encode(open(r,"rb").read()).decode()}} for r in refs]+[{"text":prompt}]
body={"contents":[{"parts":parts}],"generationConfig":{"responseModalities":["IMAGE"]}}
for attempt in range(3):
    try:
        req=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",data=json.dumps(body).encode(),headers={"Content-Type":"application/json","x-goog-api-key":k})
        r=json.load(urllib.request.urlopen(req,timeout=180))
        for p in r["candidates"][0]["content"]["parts"]:
            if "inlineData" in p: open(out,"wb").write(base64.b64decode(p["inlineData"]["data"]));print("OK",out);sys.exit(0)
        print("no image",str(r)[:300]);sys.exit(1)
    except urllib.error.HTTPError as e:
        print("HTTP",e.code,e.read()[:200]);time.sleep(5)
sys.exit(1)
