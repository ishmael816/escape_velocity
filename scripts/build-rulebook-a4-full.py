"""Package original whole-page generated art; A4 reader + A3 saddle-stitch imposition."""
from pathlib import Path
import json, copy
from PIL import Image
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib.utils import ImageReader
from pypdf import PdfReader, PdfWriter, Transformation

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT/'designs/escape-plan/rulebook-a4-full-v1'
OUT = ROOT/'output/pdf'
A4 = (210*mm, 297*mm)
A3 = (420*mm, 297*mm)
READING = OUT/'escape-velocity-rulebook-a4-complete-v1.pdf'
PRINTING = OUT/'escape-velocity-rulebook-a3-booklet-complete-v1.pdf'

def main():
    manifest = json.loads((ART/'manifest.json').read_text(encoding='utf-8'))
    titles = {1:'封面',2:'序章：工区的引力',3:'游戏目标与每周流程'}
    titles.update({p['page']:p['title'] for p in manifest})
    files = [(ART/f'page-{n:02d}-v2.png') if (ART/f'page-{n:02d}-v2.png').exists()
             else ART/f'page-{n:02d}.png' for n in range(1,29)]
    assert all(p.is_file() for p in files), [str(p) for p in files if not p.is_file()]
    OUT.mkdir(parents=True,exist_ok=True)
    pdf = canvas.Canvas(str(READING), pagesize=A4, pageCompression=1)
    pdf.setTitle('第二宇宙速度：逃逸计划 · 完整游戏说明书')
    pdf.setAuthor('第二宇宙速度：逃逸计划')
    pdf.setSubject('A4成品，28页，规则与漫画一体整页设计')
    images=[]
    for number, path in enumerate(files,1):
        with Image.open(path) as im:
            ratio=im.width/im.height
            assert abs(ratio-A4[0]/A4[1]) < .006, (number,im.size)
            width=min(A4[0],A4[1]*ratio)
            height=width/ratio
            pdf.drawImage(ImageReader(im),(A4[0]-width)/2,(A4[1]-height)/2,width,height)
            images.append({'page':number,'file':str(path),'pixels':list(im.size),
                           'effective_ppi':round(im.width/(210/25.4),1)})
        pdf.bookmarkPage(f'p{number}')
        pdf.addOutlineEntry(f'{number:02d}　{titles[number]}',f'p{number}',level=0,closed=False)
        # Annotations provide navigation without painting anything over the artwork.
        if number==4:
            targets=[3,5,7,9,11,12,13,14,15,17,18,20,21,23,25,27]
            for row,target in enumerate(targets):
                top=A4[1]*(1-(334+row*42.3)/1491)
                bottom=top-A4[1]*(40/1491)
                pdf.linkRect('',f'p{target}',(A4[0]*.155,bottom,A4[0]*.945,top),relative=0,thickness=0)
        pdf.showPage()
    pdf.save()

    reader=PdfReader(READING)
    writer=PdfWriter()
    mapping=[]
    for sheet in range(7):
        pairs=[('正面',(28-2*sheet,1+2*sheet)),('背面',(2+2*sheet,27-2*sheet))]
        for side,pair in pairs:
            target=writer.add_blank_page(width=A3[0],height=A3[1])
            for half,number in enumerate(pair):
                page=copy.deepcopy(reader.pages[number-1])
                page.pop('/Annots',None)
                target.merge_transformed_page(page,Transformation().translate(tx=half*A4[0],ty=0))
            mapping.append({'sheet':sheet+1,'side':side,'left':pair[0],'right':pair[1]})
    writer.add_metadata({'/Title':'第二宇宙速度：逃逸计划 · A3对折装订版',
        '/Subject':'A3横向，100%实际大小，双面短边翻转，顺序叠放，对折骑马钉；不要再次启用小册子拼版。'})
    with PRINTING.open('wb') as f:writer.write(f)
    assert len(reader.pages)==28
    assert len(PdfReader(PRINTING).pages)==14
    assert sorted(n for m in mapping for n in (m['left'],m['right']))==list(range(1,29))
    for source,size in ((READING,A4),(PRINTING,A3)):
        for p in PdfReader(source).pages:
            assert abs(float(p.mediabox.width)-size[0])<.01
            assert abs(float(p.mediabox.height)-size[1])<.01
    report={'reading_pages':28,'printing_sides':14,'sheets':7,'imposition':mapping,'images':images}
    (ART/'build-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    (ART/'print-instructions.md').write_text('''# A3对折成A4 · 打印与装订

- 成品：A4竖版210×297mm，共28页。
- 阅读版：28页顺序阅读，含书签和目录跳转。
- 装订版：A3横版420×297mm，共14面，使用7张纸。
- 打印时选择A3、100%／实际大小、双面短边翻转。关闭“适合页面”和打印机“小册子”功能。
- 按文件顺序叠放，第一页位于最外层，居中对折后沿折线骑马钉。
- 此版为整页生图视觉稿，保留原始图片，未后叠文字。未设出血和裁切线，适合审阅及试印；正式印厂需按印前要求另做高分辨率出血文件。
- 封面和开篇漫画沿用已确认版本；规则内页采用确认的白底书页风格；结尾漫画重新编排为两页，台词“引力归零”改为“失重了”。
''',encoding='utf-8')
    print(json.dumps({'reading':str(READING),'printing':str(PRINTING),'pages':28,'sheets':7},ensure_ascii=True))

if __name__=='__main__':main()
