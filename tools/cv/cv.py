"""The printed resume, CV_Simon_Goffin_2026.pdf. Its first source (August 2026) is lost;
this one was measured on that PDF. The words are not here: they are read from `const CV`
in index.html, so the sheet on Simon's table and the PDF cannot disagree.

    python3 tools/cv/cv.py          writes CV_Simon_Goffin_2026.pdf (Chrome, one A4 page)

Type: Carlito, Lato's own drawing at Calibri's widths, shipped with macOS (the first PDF
was in Lato). Hence K: one Lato point is K points here."""
import json,os,re,struct,subprocess,sys,tempfile,pathlib,html
R=pathlib.Path(__file__).resolve().parents[2];OUT=R/'CV_Simon_Goffin_2026.pdf';K=1.085
TTC='/System/Library/PrivateFrameworks/FontServices.framework/Versions/A/Resources/Fonts/ApplicationSupport/Carlito.ttc'
THIN='/System/Library/Frameworks/Ruby.framework/Versions/2.6/usr/lib/ruby/2.6.0/rdoc/generator/template/darkfish/fonts/Lato-Light.ttf'     # the first name; Carlito has no light
CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
src=(R/'index.html').read_text();a=src.index('const CV={');b=src.index('\n};',a)+3
CV=json.loads(subprocess.check_output(['node','-e',src[a:b]+';console.log(JSON.stringify(CV))']))
T=pathlib.Path(tempfile.mkdtemp())
d=open(TTC,'rb').read()                                  # a collection: Chrome wants one face per file
for i,o in enumerate(struct.unpack('>4I',d[12:28])):
    n=struct.unpack('>H',d[o+4:o+6])[0];out=d[o:o+12];pos=12+16*n;body=b''
    for k in range(n):
        tag,cs,of,ln=struct.unpack('>4sIII',d[o+12+16*k:o+28+16*k])
        out+=struct.pack('>4sIII',tag,cs,pos+len(body),ln);body+=d[of:of+ln]+b'\0'*(-ln%4)
    (T/f'{i}.ttf').write_bytes(out+body)
if os.path.exists(THIN):(T/'thin.ttf').write_bytes(open(THIN,'rb').read())
e=html.escape
def P(n):return f'{n*K:.2f}pt'
def job(t,c,when,sub,bul,extra=''):
    w=re.sub(r'\((.*)\)',r'<i>(\1)</i>',e(when))
    return (f'<div class="j"><p class="t"><span><b>{e(t)}</b> <s>·</s> <b class="c">{e(c)}</b></span><em>{w}</em></p>'
      +(f'<p class="s">{e(sub)}</p>' if sub else '')+extra+(('<ul>'+''.join(f'<li>{e(x)}</li>' for x in bul)+'</ul>') if bul else '')+'</div>')
prof=''.join(f'<b>{e(x)}</b>' if k else e(x) for x,k in CV['profile'])
skills=''.join(f'<h3>{e(h)}</h3><p class="k">{e(x)}</p>' for h,x in CV['skills'])
tel,mail,st,town=CV['contact']
ICON={'tel':'M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z',
 'mail':'M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5z',
 'pin':'M12 2C8.1 2 5 5.1 5 9c0 5.3 7 13 7 13s7-7.7 7-13c0-3.9-3.1-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z'}
def row(i,x):return f'<p class="r"><svg viewBox="0 0 24 24"><path d="{ICON[i]}"/></svg><span>{x}</span></p>'
page=f'''<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Simon Goffin, resume</title><style>
@font-face{{font-family:L;src:url(0.ttf)}}@font-face{{font-family:L;font-style:italic;src:url(1.ttf)}}
@font-face{{font-family:L;font-weight:700;src:url(3.ttf)}}@font-face{{font-family:Thin;src:url(thin.ttf)}}
@page{{size:A4;margin:0}}*{{box-sizing:border-box;margin:0;padding:0}}
body{{width:595pt;height:841.5pt;position:relative;font:{P(8.5)}/11.8pt L;color:#333;-webkit-print-color-adjust:exact;overflow:hidden}}
aside{{position:absolute;left:0;top:0;bottom:0;width:186.7pt;background:#16243c;color:#dce3ec;padding:32.6pt 19.5pt 0 19.8pt}}
aside img{{display:block;width:94.5pt;height:94.5pt;border-radius:50%;border:1.5pt solid #35507a;margin:0 auto}}
h2{{font-size:{P(11.5)};line-height:14pt;letter-spacing:.9pt;color:#1e3050;border-bottom:.75pt solid #1e3050;padding-bottom:2.2pt;text-transform:uppercase}}
aside h2{{font-size:{P(10)};letter-spacing:.8pt;color:#dce3ec;border-color:#fff;margin:21pt 0 9.5pt;padding-bottom:3pt}}
aside h3{{font-size:{P(7.6)};line-height:10pt;color:#8fb5e8;letter-spacing:.3pt;margin:0 0 2.5pt}}
aside .k{{font-size:{P(8.4)};line-height:12pt;margin-bottom:7.5pt}}
.r{{display:flex;font-size:{P(8.6)};line-height:11.3pt;margin-bottom:8pt}}.r svg{{width:8.6pt;height:8.6pt;fill:#dce3ec;margin:1.2pt 9pt 0 0;flex:none}}
aside li{{list-style:none;font-size:{P(8.4)};line-height:11.3pt;margin-bottom:5pt;padding-left:9.1pt;position:relative}}
aside li:before{{content:"";position:absolute;left:0;top:4pt;width:3.6pt;height:3pt;border-radius:50%;background:#7fa3d6}}
.l{{font-size:{P(8.6)};line-height:12.75pt}}.l span{{color:#9eb0c7}}
main{{position:absolute;left:211.2pt;top:0;width:358.6pt;padding-top:29.5pt}}
h1{{text-align:center;font-size:{P(25)};line-height:30pt;letter-spacing:.6pt;color:#4a4a4a;font-weight:700}}h1 span{{font:300 .92em Thin,L;color:#1e3050;letter-spacing:1.3pt}}
.role{{text-align:center;font-size:{P(8.9)};line-height:12pt;letter-spacing:1.03pt;color:#3d4a5c;margin-top:2.5pt;white-space:nowrap}}
.bar{{width:74.2pt;height:2.2pt;background:#1e3050;margin:6pt auto 13.5pt}}
.p{{font-size:{P(8.8)};line-height:12.5pt;text-align:justify;margin:7pt 0 12.5pt}}.p b{{color:#1e3050}}
.rail{{position:relative;margin:8pt 0 12pt;padding-left:13pt}}
.rail:before{{content:"";position:absolute;left:2.5pt;top:5pt;bottom:1pt;width:.75pt;background:#9fb2cc}}
.j{{position:relative;margin-bottom:8pt}}.j:before{{content:"";position:absolute;left:-12pt;top:3.6pt;width:4.5pt;height:4.5pt;border-radius:50%;background:#1e3050}}
.t{{display:flex;justify-content:space-between;font-size:{P(9.5)};line-height:12.5pt;color:#1f1f1f}}.t s{{text-decoration:none;color:#99a3b3}}.t .c{{color:#1e3050}}
.t em{{font-style:normal;font-weight:700;font-size:{P(8.4)};color:#4a5766}}.t em i{{font-weight:400}}
.s{{font-style:italic;color:#596370;line-height:11.6pt;margin-bottom:1.5pt}}.d i{{color:#596370}}
main li{{list-style:none;line-height:11.3pt;margin-bottom:2.4pt;padding-left:9.1pt;position:relative}}
main li:before{{content:"";position:absolute;left:1.6pt;top:4.2pt;width:3pt;height:3pt;border-radius:50%;background:#6e8099}}
</style><aside><img src="photo.jpg"><h2 style="margin-top:20pt">Contact</h2>{row('tel',e(tel))}{row('mail',e(mail))}{row('pin',e(st)+'<br>'+e(town))}
<h2>Skills</h2>{skills}<h2>Certifications</h2><ul>{''.join(f'<li>{e(x)}</li>' for x in CV['certs'])}</ul>
<h2>Languages</h2>{''.join(f'<p class="l"><b>{e(x)}</b> <span>· {e(y)}</span></p>' for x,y in CV['langs'])}</aside>
<main><h1>{CV['name'][0]} <span>{CV['name'][1]}</span></h1><p class="role">{e(CV['role'])}</p><div class="bar"></div>
<h2>Profile</h2><p class="p">{prof}</p><h2>Work experience</h2><div class="rail">{''.join(job(j['t'],j['c'],j['d'],j['s'],j['b']) for j in CV['jobs'])}</div>
<h2>Education</h2><div class="rail">{''.join(job(x['t'],x['c'],x['d'],'',[],f"<p class='d'>{e(x['b'])}<i>{e(x['i'])}</i></p>") for x in CV['edu'])}</div></main></html>'''
(T/'cv.html').write_text(page);(T/'photo.jpg').write_bytes((R/'photo.jpg').read_bytes())
out=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else OUT
subprocess.run([CHROME,'--headless=new','--disable-gpu','--no-pdf-header-footer',f'--user-data-dir={T}/p',f'--print-to-pdf={out}',(T/'cv.html').as_uri()],check=True,stderr=subprocess.DEVNULL)
print(out)
