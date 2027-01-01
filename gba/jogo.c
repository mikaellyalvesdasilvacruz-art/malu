// Jogos de uma criança para Game Boy Advance. KID: 0 Malu, 1 Davi, 2 Ana.
// Regras: sem precisar ler, sem perder; START ou SELECT sempre voltam ao menu.
typedef unsigned short u16; typedef unsigned int u32;
#define REG(a) (*(volatile u16*)(a))
// modo 4: 256 cores e duas páginas; desenha na escondida e troca
static unsigned char*tela=(unsigned char*)0x0600A000;
static u16 cores[64];static int ncores=1;
#define C(r,g,b) ((r)|((g)<<5)|((b)<<10))
#define PRETO C(4,3,7)
#define BRANCO C(31,31,31)
#define VERMELHO C(28,6,8)
#define LARANJA C(31,18,4)
#define AMARELO C(31,27,5)
#define VERDE C(9,23,9)
#define CIANO C(8,24,27)
#define AZUL C(7,12,28)
#define ROXO C(18,9,25)
#define ROSA C(31,15,21)
#define MARROM C(15,8,4)
#define PELE C(29,21,15)
#define CINZA C(18,18,20)
#if KID==0
#define TITULO "JOGOS DA MALU"
#define TEMA ROSA
#define FUNDO C(29,25,31)
#define PARES 6
#define ESPERA 10
#elif KID==1
#define TITULO "JOGOS DO DAVI"
#define TEMA AZUL
#define FUNDO C(25,29,31)
#define PARES 3
#define ESPERA 12
#else
#define TITULO "JOGOS DA ANA"
#define TEMA ROXO
#define FUNDO C(27,26,31)
#define PARES 8
#define ESPERA 6
#endif
enum{A=1,B=2,SELECT=4,START=8,DIR=16,ESQ=32,CIMA=64,BAIXO=128,R=256,L=512};
static u16 segura,apertou; static u32 quadro,semente=12345;
static int sorte(int n){semente=semente*1103515245u+12345u;return (int)((semente>>16)%(u32)n);}

// ---------- som ----------
static void som_liga(void){REG(0x04000084)=0x80;REG(0x04000080)=0xFF77;REG(0x04000082)=2;}
static const u16 NOTAS[]={1046,1155,1253,1297,1379,1452,1517,1547,1602}; // dó4..ré5
static void toca(int n){REG(0x04000068)=0xA2C0;REG(0x0400006C)=0x8000|NOTAS[n];}
static const signed char*fila;static int fila_t;
static void musica(const signed char*m){fila=m;fila_t=0;}
static void som_passo(void){
 if(fila){ if(fila_t==0){if(*fila<0){fila=0;return;}toca(*fila++);fila_t=5;} fila_t--; }
}
static const signed char VIVA[]={0,2,4,7,4,7,-1},PONTO[]={4,7,-1},NAO[]={1,0,-1};

// ---------- desenho ----------
__attribute__((section(".iwram"),target("arm"),long_call,noinline))
static void ret(int x,int y,int w,int h,u16 c){
 if(x<0){w+=x;x=0;} if(y<0){h+=y;y=0;} if(x+w>240)w=240-x; if(y+h>160)h=160-y;
 if(w<=0||h<=0)return;
 int k=1;while(k<ncores&&cores[k]!=c)k++;
 if(k==ncores){cores[k]=c;((volatile u16*)0x05000000)[k]=c;ncores++;}
 u32 cc=k*0x01010101u;
 for(int j=0;j<h;j++){
  unsigned char*p=tela+(y+j)*240+x;int n=w;
  if((u32)p&1){u16*m=(u16*)(p-1);*m=(*m&0x00FF)|(k<<8);p++;n--;}
  if(n>=2&&((u32)p&2)){*(u16*)p=cc;p+=2;n-=2;}
  u32*q=(u32*)p;
  for(;n>=16;n-=16){register u32 r0 asm("r4")=cc,r1 asm("r5")=cc,r2 asm("r6")=cc,r3 asm("r8")=cc;asm volatile("stmia %0!,{%1,%2,%3,%4}":"+r"(q):"r"(r0),"r"(r1),"r"(r2),"r"(r3):"memory");}
  for(;n>=4;n-=4)*q++=cc;
  u16*m=(u16*)q;
  if(n>=2){*m++=cc;n-=2;}
  if(n)*m=(*m&0xFF00)|k;
 }
}
static void elipse(int cx,int cy,int rx,int ry,u16 c){
 int x=rx;
 for(int y=0;y<=ry;y++){
  while(x>0&&x*x*ry*ry+y*y*rx*rx>rx*rx*ry*ry)x--;
  ret(cx-x,cy-y,2*x+1,1,c);ret(cx-x,cy+y,2*x+1,1,c);
 }
}
static void caixa(int x,int y,int w,int h,u16 c){ret(x+2,y,w-4,1,c);ret(x+1,y+1,w-2,1,c);ret(x,y+2,w,h-4,c);ret(x+1,y+h-2,w-2,1,c);ret(x+2,y+h-1,w-4,1,c);}
static void moldura(int x,int y,int w,int h,u16 c){ret(x,y,w,3,c);ret(x,y+h-3,w,3,c);ret(x,y,3,h,c);ret(x+w-3,y,3,h,c);}
static const struct{char c;unsigned char l[7];}FONTE[]={
{'A',{14,17,17,31,17,17,17}},{'B',{30,17,30,17,17,17,30}},{'C',{14,17,16,16,16,17,14}},{'D',{30,17,17,17,17,17,30}},{'E',{31,16,30,16,16,16,31}},
{'F',{31,16,30,16,16,16,16}},{'G',{14,17,16,23,17,17,14}},{'H',{17,17,31,17,17,17,17}},{'I',{14,4,4,4,4,4,14}},{'J',{7,2,2,2,2,18,12}},
{'L',{16,16,16,16,16,16,31}},{'M',{17,27,21,21,17,17,17}},{'N',{17,25,21,19,17,17,17}},{'O',{14,17,17,17,17,17,14}},{'P',{30,17,17,30,16,16,16}},
{'Q',{14,17,17,17,21,18,13}},{'R',{30,17,17,30,20,18,17}},{'S',{15,16,14,1,1,17,14}},{'T',{31,4,4,4,4,4,4}},{'U',{17,17,17,17,17,17,14}},
{'V',{17,17,17,17,17,10,4}},{'Z',{31,1,2,4,8,16,31}},{'!',{4,4,4,4,4,0,4}}};
static void texto(const char*s,int y,int e,u16 c){
 int n=0;while(s[n])n++;
 int x=120-(n*6*e-e)/2;
 for(;*s;s++,x+=6*e)for(unsigned k=0;k<sizeof FONTE/sizeof *FONTE;k++)if(FONTE[k].c==*s)
  for(int j=0;j<7;j++)for(int i=0;i<5;i++)if(FONTE[k].l[j]&(16>>i))ret(x+i*e,y+j*e,e,e,c);
}

// ---------- desenhos 12x12 ----------
static u16 cor(char c){switch(c){case 'k':return PRETO;case 'w':return BRANCO;case 'r':return VERMELHO;case 'o':return LARANJA;case 'y':return AMARELO;
 case 'g':return VERDE;case 'c':return CIANO;case 'b':return AZUL;case 'p':return ROXO;case 'm':return ROSA;case 'n':return MARROM;case 's':return PELE;default:return CINZA;}}
enum{ESTRELA,MACA,CORACAO,BOLO,GATO,FLOR,BOLA,CARRO,CORUJA,BANANA,PINCEL,NOTA,BICHO,COBRA,EU,CARTA};
static const char*const ICO[][12]={
{".....kk.....","....kyyk....","....kyyk....","kkkkyyyykkkk","kyyyyyyyyyyk",".kyykyykyyk.","..kyyyyyyk..","..kyyyyyyk..",".kyyykkyyyk.",".kyyk..kyyk.","kyyk....kyyk","kkk......kkk"},
{"......n.....",".....n.gg...","..kkkngggk..",".krrrkrrrrk.","krwrrrrrrrrk","krwrrrrrrrrk","krrrrrrrrrrk","krrrrrrrrrrk",".krrrrrrrrk.",".krrrrrrrrk.","..krrrkrrk..","...kkk.kk..."},
{"............","..kkk..kkk..",".kmmmkkmmmk.","kmwmmmmmmmmk","kmwmmmmmmmmk","kmmmmmmmmmmk",".kmmmmmmmmk.","..kmmmmmmk..","...kmmmmk...","....kmmk....",".....kk.....","............"},
{".....oy.....",".....oo.....",".....cc.....",".....cc.....","..kkkkkkkk..",".kmmmmmmmmk.",".kmwmmwmmmk.",".knnnnnnnnk.",".kwwwwwwwwk.",".knnnnnnnnk.","kkkkkkkkkkkk","kggggggggggk"},
{".kk......kk.",".kok....kok.",".koookkoook.",".koooooooook","koooooooooook","kookooooookok","koooooooooook","koooommooooo","kooowkkwoook",".koowwwwook.","..kooooook..","...kkkkkk..."},
{"....mmmm....","....mmmm....",".mmmmmmmmmm.",".mmmmyymmmm.",".mmmyyyymmm.",".mmmmyymmmm.",".mmmmmmmmmm.","....mmmm....",".....gg.....","..ggggg.....","...gggg.....",".....gg....."},
{"....kkkk....","..kkwwwwkk..",".kwwwkkwwwk.",".kwwkkkkwwk.","kkwwwkkwwwkk","kkkwwwwwwkkk","kkwwwwwwwwkk","kwwwwkkwwwwk",".kwwkkkkwwk.",".kwwwkkwwwk.","..kkwwwwkk..","....kkkk...."},
{"............","............","...kkkkkk...","..kcckcccck.",".kccckccccck",".kbbbbbbbbbbk","kbbbbbbbbbbbk","krbbbbbbbbbyk","kkkkbbbbkkkk",".kggk....kggk","..kk......kk","............"},
{".kk......kk.",".knkkkkkknk.",".knnnnnnnnk.",".kwwwnnwwwk.","kwwkwwwwkwwk","kwkkkwwkkkwk",".kwwwyywwwk.",".knnnyynnnk.",".knsnnnnsnk.",".knnsnnsnnk.","..knnnnnnk..","...yy..yy..."},
{".......kk...",".......kk...","......kyk...",".....kyyk...",".....kyyk...","....kyyyk...","...kyyyyk...",".kkyyyyyk...","kyyyyyyk....","kyyyyyk.....",".kkyykk.....","...kk......."},
{"..........nn",".........nn.","........nn..",".......nn...","......nn....",".....kk.....","....krrk....","...krrrk....","..krrrrk....","..krrrk.....",".kkkkk......","k..........."},
{"....kkkkkkk.","....kkkkkkk.","....k.....k.","....k.....k.","....k.....k.","....k.....k.","..kkk...kkk.",".kkkk..kkkk.",".kkkk..kkkk.","..kk....kk..","............","............"},
{".kk......kk.","kwwk....kwwk","kwmkkkkkkmwk",".kwwwwwwwwk.","kwwwwwwwwwwk","kwwkwwwwkwwk","kwwkwwwwkwwk","kwmwwmmwwmwk","kwwwwkkwwwwk",".kwwwwwwwwk.","..kkwwwwkk..","....kkkk...."},
{"............","...kkkk.....","..kggggk....","..kgkgkk....","..kggggk....","...kgggk....","....kggk....",".kkkkggk....","kgggggk.....","kggkkk......","kgggggggggk.",".kkkkkkkkk.."},
#if KID==0
{"...nnnnnn...","..nnnnnnnn..",".mmnnnnnnmm.",".nnssssssnn.","nnnsksskssnn","nnnssssssnnn","nn.sswwss.nn","....ssss....","...mmmmmm...","..smmmmmms..","...mwmmwm...","...ss..ss..."},
#elif KID==1
{"....nnnn....","...nnnnnn...","..nnnnnnnn..","..nssssssn..","..ssksskss..","..ssssssss..","...sswwss...","....ssss....","...wwkkww...","..swwkkwws..","...bbbbbb...","...kk..kk..."},
#else
{"...nnnnnn...","..nnnnnnnn..","..nnnnnnnnn.",".nnsssssnnn.",".nsksskssnn.",".nssssssnnn.",".nnsswwssnn.","..n.ssss.nn.","...pppppp...","..sppppppps.","...bbbbbb...","...ss..ss..."},
#endif
{".kkkkkkkkkk.","kppppppppppk","kpppwwwwpppk","kppwwppwwppk","kppppppwwppk","kpppppwwpppk","kppppwwppppk","kppppppppppk","kppppwwppppk","kppppwwppppk","kppppppppppk",".kkkkkkkkkk."}};
static void ico(int k,int x,int y,int e){
 for(int j=0;j<12;j++){const char*l=ICO[k][j];for(int i=0,f;i<12;i=f){for(f=i+1;f<12&&l[f]==l[i];f++);if(l[i]!='.')ret(x+i*e,y+j*e,(f-i)*e,e,cor(l[i]));}}
}

// ---------- quadro ----------
static void mostra(void){
 static u16 marca;
 while((u16)(REG(0x04000108)-marca)<420); // ~1,5 quadro desde o último
 while(REG(0x04000006)>=160);while(REG(0x04000006)<160);
 marca=REG(0x04000108);
 REG(0x04000000)^=0x10;tela=(unsigned char*)((u32)tela^0xA000);
 u16 antes=segura;segura=~REG(0x04000130)&0x3FF;apertou=segura&~antes;quadro++;semente+=segura+1;som_passo();
}
static int saiu(void){return apertou&(START|SELECT);}
static int festa(void){
 musica(VIVA);
 for(int t=0;t<100;t++){
  ret(0,0,240,160,TEMA);
  for(int i=0;i<14;i++)ico(i%3?ESTRELA:CORACAO,(i*53+7)%228,(i*31+t*(1+i%3))%172-12,1);
  caixa(40,40,160,80,BRANCO);texto("VIVA!",52,3,TEMA);ico(EU,96,74,4-(t/6%2));
  mostra();if(saiu()||(t>20&&apertou&A))return saiu();
 }
 return 0;
}

// ---------- 1: pular ----------
static void pular(void){
 for(int fase=0;;fase++){
  int x=20,y=112,vy=0,chao=1,pegas=0;unsigned tirada=0;
  static const short ex[12]={90,150,215,285,340,400,470,520,590,650,700,760};
  static const short ey[12]={110,80,110,60,110,85,110,70,110,55,90,110};
  static const short px[5]={140,275,390,510,640},py[5]={112,92,112,100,88};
  for(;;){
   mostra();if(saiu())return;
   int vx=(segura&DIR)?3:(segura&ESQ)?-3:0;x+=vx;if(x<0)x=0;
   if(chao&&(apertou&(A|B|CIMA))){vy=-56;chao=0;toca(4);}
   vy+=3;if(vy>48)vy=48;int ny=y+vy/8,piso=112;
   for(int i=0;i<5;i++)if(x+20>px[i]&&x+4<px[i]+44&&y<=py[i])if(py[i]<piso)piso=py[i];
   chao=0;if(ny>=piso){ny=piso;vy=0;chao=1;}y=ny;
   for(int i=0;i<12;i++)if(!(tirada&(1u<<i))&&x+20>ex[i]&&x+4<ex[i]+12&&y+24>ey[i]&&y<ey[i]+14){tirada|=1u<<i;pegas++;musica(PONTO);}
   int cam=x-80;if(cam<0)cam=0;if(cam>580)cam=580;
   ret(0,0,240,136,fase%2?C(8,9,19):C(20,27,31));ret(0,136,240,24,VERDE);ret(0,136,240,4,C(13,28,12));
   elipse(200-cam/8,28,14,14,fase%2?BRANCO:AMARELO);
   for(int i=0;i<5;i++)caixa(px[i]-cam,py[i]+24,44,8,TEMA);
   for(int i=0;i<12;i++)if(!(tirada&(1u<<i)))ico(ESTRELA,ex[i]-cam,ey[i],1);
   ret(790-cam,80,3,56,MARROM);caixa(793-cam,80,26,18,TEMA);
   ico(EU,x-cam,y,2);
   ico(ESTRELA,6,4,1);for(int i=0;i<pegas;i++)ret(22+i*7,8,5,5,AMARELO);
   if(x>=780){if(festa())return;break;}
  }
 }
}

// ---------- 2: pegar ----------
static void pegar(void){
#if KID==1
 static const int cai[3]={BOLA,CARRO,ESTRELA};
#else
 static const int cai[3]={MACA,BANANA,BOLO};
#endif
 for(;;){
  int x=100,n=0,fx=40+sorte(150),fy=-20,tipo=cai[sorte(3)];
  while(n<10){
   mostra();if(saiu())return;
   if(segura&DIR)x+=5;if(segura&ESQ)x-=5;if(x<0)x=0;if(x>192)x=192;
   fy+=KID==2?2:1;
   if(fy>102&&fy<130&&fx+24>x&&fx<x+48){n++;musica(PONTO);fy=-24;fx=10+sorte(195);tipo=cai[sorte(3)];}
   if(fy>150){fy=-24;fx=10+sorte(195);}
   ret(0,0,240,160,FUNDO);ret(0,146,240,14,VERDE);
   ico(tipo,fx,fy,2);ico(EU,x+12,108,2);caixa(x,128,48,18,MARROM);ret(x+3,132,42,3,LARANJA);
   for(int i=0;i<10;i++)caixa(20+i*20,4,16,10,i<n?TEMA:BRANCO);
  }
  if(festa())return;
 }
}

// ---------- 3: pintar ----------
typedef struct{unsigned char oval,x,y,rx,ry;}Forma;
static const Forma BORBOLETA[7]={{1,85,50,32,28},{1,155,50,32,28},{1,90,100,24,22},{1,150,100,24,22},{1,120,75,9,48},{1,80,48,10,9},{1,160,48,10,9}};
static const Forma CASA[7]={{0,120,40,62,12},{0,120,92,50,38},{0,104,108,13,22},{0,142,82,13,13},{1,40,35,20,20},{1,196,70,24,32},{0,196,114,6,14}};
static const Forma FLORZ[7]={{1,120,32,18,20},{1,154,56,20,18},{1,86,56,20,18},{1,120,82,18,20},{1,120,57,16,16},{0,120,114,5,18},{0,120,138,40,8}};
static const Forma CARRINHO[7]={{0,120,62,42,20},{0,120,94,80,16},{0,100,62,15,13},{0,140,62,15,13},{1,75,114,18,18},{1,165,114,18,18},{1,195,30,18,18}};
static const Forma CORUJAZ[7]={{1,120,88,48,52},{1,120,104,28,32},{1,100,62,19,19},{1,140,62,19,19},{1,100,62,7,7},{1,140,62,7,7},{0,120,82,7,7}};
static void pintar(void){
#if KID==1
 static const Forma*const D[3]={CARRINHO,CASA,BORBOLETA};
#elif KID==2
 static const Forma*const D[3]={CORUJAZ,BORBOLETA,FLORZ};
#else
 static const Forma*const D[3]={BORBOLETA,FLORZ,CASA};
#endif
 static const u16 T[8]={VERMELHO,LARANJA,AMARELO,VERDE,CIANO,AZUL,ROXO,ROSA};
 int d=0,onde=0,tinta=0; u16 pint[3][7];
 for(int a=0;a<3;a++)for(int i=0;i<7;i++)pint[a][i]=BRANCO;
 for(;;){
  mostra();if(saiu())return;
  if(apertou&(DIR|BAIXO))onde=(onde+1)%7;
  if(apertou&(ESQ|CIMA))onde=(onde+6)%7;
  if(apertou&(B|R)){tinta=(tinta+1)%8;toca(tinta);}
  if(apertou&L){d=(d+1)%3;onde=0;toca(7);}
  if(apertou&A){
   pint[d][onde]=T[tinta];toca(tinta);
   int falta=0;for(int i=0;i<7;i++)falta+=pint[d][i]==BRANCO;
   if(!falta){if(festa())return;for(int i=0;i<7;i++)pint[d][i]=BRANCO;d=(d+1)%3;onde=0;}
   else onde=(onde+1)%7;
  }
  ret(0,0,240,160,C(29,29,28));
  for(int i=0;i<7;i++){const Forma*f=&D[d][i];
   if(f->oval){elipse(f->x,f->y,f->rx+2,f->ry+2,PRETO);elipse(f->x,f->y,f->rx,f->ry,pint[d][i]);}
   else{ret(f->x-f->rx-2,f->y-f->ry-2,2*f->rx+4,2*f->ry+4,PRETO);ret(f->x-f->rx,f->y-f->ry,2*f->rx,2*f->ry,pint[d][i]);}
  }
  const Forma*f=&D[d][onde];ico(PINCEL,f->x-2,f->y-22+(quadro/8%2)*3,2);
  for(int i=0;i<8;i++){int y=4+i*19;ret(220,y,16,16,T[i]);if(i==tinta)moldura(217,y-3,22,22,PRETO);}
  ico(PINCEL,6,6,1);ret(6,22,16,16,T[tinta]);
 }
}

// ---------- 4: piano ----------
static void piano(void){
 static const u16 T[8]={VERMELHO,LARANJA,AMARELO,VERDE,CIANO,AZUL,ROXO,ROSA};
 static const signed char brilha[14]={0,0,4,4,5,5,4,3,3,2,2,1,1,0};
 int t=3,aceso=0,guia=-1;
 for(;;){
  mostra();if(saiu())return;
  if(apertou&DIR)t=(t+1)%8;if(apertou&ESQ)t=(t+7)%8;
  if(apertou&B){guia=guia<0?0:-1;toca(7);if(guia==0)t=brilha[0];}
  if(apertou&A){toca(t);aceso=6;if(guia>=0&&t==brilha[guia]){if(++guia>=14){guia=-1;if(festa())return;}}}
  if(aceso)aceso--;
  ret(0,0,240,160,C(9,7,14));
  ico(NOTA,20,14,3);ico(NOTA,184,20,3);ico(EU,102,aceso?6:12,3);
  for(int i=0;i<8;i++){
   int h=(i==t&&aceso)?86:92;caixa(4+i*29,60+(92-h),27,h,T[i]);
   if(guia>=0&&brilha[guia]==i)ico(ESTRELA,6+i*29,70,2);
  }
  ret(4+t*29+9,154,9,5,BRANCO);moldura(3+t*29,59,29,95,BRANCO);
  ico(ESTRELA,222,4,1);
 }
}

// ---------- 5: memória ----------
static void memoria(void){
 static const int FIG[8]={GATO,FLOR,CORACAO,MACA,ESTRELA,CORUJA,BOLO,BOLA};
 const int n=PARES*2,col=KID==1?3:4,lin=n/col,w=44,h=lin>3?37:46;
 const int x0=120-col*(w+4)/2,y0=80-lin*(h+3)/2;
 for(;;){
  int v[16],aberta[16],cur=0,um=-1,dois=-1,espera=0,achou=0;
  for(int i=0;i<n;i++){v[i]=i/2;aberta[i]=0;}
  for(int i=n-1;i>0;i--){int j=sorte(i+1),t=v[i];v[i]=v[j];v[j]=t;}
  while(achou<PARES){
   mostra();if(saiu())return;
   if(apertou&DIR)cur=(cur+1)%n;if(apertou&ESQ)cur=(cur+n-1)%n;
   if(apertou&BAIXO)cur=(cur+col)%n;if(apertou&CIMA)cur=(cur+n-col)%n;
   if(espera){if(!--espera){aberta[um]=aberta[dois]=0;um=dois=-1;}}
   else if((apertou&A)&&!aberta[cur]){
    aberta[cur]=1;toca(v[cur]);
    if(um<0)um=cur;else if(v[um]==v[cur]){um=-1;achou++;musica(PONTO);}else{dois=cur;espera=35;}
   }
   ret(0,0,240,160,FUNDO);
   for(int i=0;i<n;i++){int x=x0+i%col*(w+4),y=y0+i/col*(h+3);
    caixa(x,y,w,h,aberta[i]?BRANCO:TEMA);
    ico(aberta[i]?FIG[v[i]]:CARTA,x+(w-36)/2,y+(h-36)/2,3);
    if(i==cur)moldura(x-2,y-2,w+4,h+4,PRETO);
   }
  }
  if(festa())return;
 }
}

// ---------- 6: cobrinha (atravessa as paredes e nunca morre) ----------
static void cobrinha(void){
 for(;;){
  signed char cx[12],cy[12];int len=3,dx=1,dy=0,ndx=1,ndy=0,fx=14,fy=5,t=0,comeu=0;
  for(int i=0;i<12;i++){cx[i]=5-(i<3?i:2);cy[i]=5;}
  while(comeu<8){
   mostra();if(saiu())return;
   if((apertou&DIR)&&!dx){ndx=1;ndy=0;}if((apertou&ESQ)&&!dx){ndx=-1;ndy=0;}
   if((apertou&CIMA)&&!dy){ndx=0;ndy=-1;}if((apertou&BAIXO)&&!dy){ndx=0;ndy=1;}
   if(++t>=ESPERA){t=0;dx=ndx;dy=ndy;
    for(int i=11;i>0;i--){cx[i]=cx[i-1];cy[i]=cy[i-1];}
    cx[0]=(cx[0]+dx+20)%20;cy[0]=(cy[0]+dy+12)%12;
    if(cx[0]==fx&&cy[0]==fy){len++;comeu++;musica(PONTO);fx=sorte(20);fy=sorte(12);}
   }
   ret(0,0,240,16,C(20,25,14));ret(0,16,240,144,C(24,29,18));
   ico(MACA,fx*12,16+fy*12,1);
   for(int i=len-1;i>=0;i--)caixa(cx[i]*12,16+cy[i]*12,12,12,i?VERDE:C(3,15,4));
   ret(cx[0]*12+2,18+cy[0]*12,3,3,BRANCO);ret(cx[0]*12+7,18+cy[0]*12,3,3,BRANCO);
   for(int i=0;i<8;i++)caixa(40+i*20,3,16,10,i<comeu?TEMA:BRANCO);
  }
  if(festa())return;
 }
}

// ---------- 7: bichinho ----------
static void bichinho(void){
 static const int BOTAO[4]={MACA,BOLA,FLOR,NOTA};
 int cur=0,quer=sorte(4),anima=0,coracoes=0;
 for(;;){
  mostra();if(saiu())return;
  if(!anima){
   if(apertou&DIR)cur=(cur+1)%4;if(apertou&ESQ)cur=(cur+3)%4;
   if(apertou&A){if(cur==quer){anima=40;coracoes++;musica(PONTO);}else musica(NAO);}
  }else if(!--anima){
   if(coracoes>=5){coracoes=0;if(festa())return;}
   int q=sorte(3);quer=q>=quer?q+1:q;
  }
  ret(0,0,240,160,FUNDO);ret(0,104,240,56,C(24,20,28));
  ico(BICHO,90,46-(anima?(anima/5%2)*8:0),5);
  if(!anima){caixa(160,14,48,44,BRANCO);ico(BOTAO[quer],166,18,3);}
  else for(int i=0;i<3;i++)ico(CORACAO,40+i*70,20+anima/2,2);
  for(int i=0;i<coracoes;i++)ico(CORACAO,6+i*14,4,1);
  for(int i=0;i<4;i++){int x=16+i*55;caixa(x,112,44,44,BRANCO);ico(BOTAO[i],x+4,116,3);if(i==cur)moldura(x-3,109,50,50,TEMA);}
 }
}

// ---------- menu ----------
int main(void){
 REG(0x04000000)=0x0404;REG(0x0400010A)=0x83;REG(0x04000204)=0x4317;som_liga();
 static const struct{const char*nome;int icone;void(*joga)(void);}J[7]={
  {"PULAR",ESTRELA,pular},{"PEGAR",MACA,pegar},{"PINTAR",PINCEL,pintar},{"PIANO",NOTA,piano},
  {"MEMORIA",CARTA,memoria},{"COBRINHA",COBRA,cobrinha},{"BICHINHO",BICHO,bichinho}};
 int cur=0;musica(VIVA);
 for(;;){
  mostra();
  if(apertou&DIR){cur=(cur+1)%7;toca(cur);}if(apertou&ESQ){cur=(cur+6)%7;toca(cur);}
  if(apertou&(BAIXO|CIMA)){cur=cur<4?cur+4:cur-4;if(cur>6)cur=6;toca(cur);}
  if(apertou&A){J[cur].joga();musica(PONTO);continue;}
  ret(0,0,240,160,FUNDO);texto(TITULO,6,2,TEMA);
  for(int i=0;i<8;i++){int x=6+i%4*58,y=26+i/4*56;
   caixa(x,y,54,50,BRANCO);
   ico(i<7?J[i].icone:EU,x+9,y+7-(i==cur&&quadro/8%2)*3,3);
   if(i==cur)moldura(x-2,y-2,58,54,TEMA);
  }
  texto(J[cur].nome,140,2,PRETO);
 }
}
