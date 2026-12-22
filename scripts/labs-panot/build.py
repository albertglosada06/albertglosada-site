"""Joins labs/panot into a single html file. Usage: python build.py out.html"""
import base64,sys
import os
d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../labs/panot/');r=lambda f:open(d+f).read()
h=r('index.html').replace('<link rel="stylesheet" href="panot.css">','<style>\n'+r('panot.css')+'</style>')
g=base64.b64encode(open(d+'gaudi.png','rb').read()).decode()
h=h.replace('<script src="relief.js"></script><script src="panot.js"></script>','<script>window.GAUDI="data:image/png;base64,'+g+'"</script>\n<script>\n'+r('relief.js')+'</script>\n<script>\n'+r('panot.js')+'</script>')
open(sys.argv[1],'w').write(h);print(len(h))
