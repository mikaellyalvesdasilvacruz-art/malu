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
#define PARES 8
#define ESPERA 8
#elif KID==1
#define TITULO "JOGOS DO DAVI"
#define TEMA AZUL
#define FUNDO C(25,29,31)
#define PARES 4
#define ESPERA 11
#else
#define TITULO "JOGOS DA ANA"
#define TEMA ROXO
#define FUNDO C(27,26,31)
#define PARES 8
#define ESPERA 5
#endif
enum{A=1,B=2,SELECT=4,START=8,DIR=16,ESQ=32,CIMA=64,BAIXO=128,R=256,L=512};
volatile int alvo[4]; // posição da resposta, lida pelo teste automático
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
{'V',{17,17,17,17,17,10,4}},{'Z',{31,1,2,4,8,16,31}},{'!',{4,4,4,4,4,0,4}},{'?',{14,17,1,2,4,0,4}},{'+',{0,4,4,31,4,4,0}},{'X',{0,17,10,4,10,17,0}},{'_',{0,0,0,0,0,0,31}},
{'0',{14,17,19,21,25,17,14}},{'1',{4,12,4,4,4,4,14}},{'2',{14,17,1,2,4,8,31}},{'3',{31,2,4,2,1,17,14}},{'4',{2,6,10,18,31,2,2}},
{'5',{31,16,30,1,1,17,14}},{'6',{6,8,16,30,17,17,14}},{'7',{31,1,2,4,8,8,8}},{'8',{14,17,17,14,17,17,14}},{'9',{14,17,17,15,1,2,12}}};
static void escreve(const char*s,int x,int y,int e,u16 c){
 for(;*s;s++,x+=6*e)for(unsigned k=0;k<sizeof FONTE/sizeof *FONTE;k++)if(FONTE[k].c==*s)
  for(int j=0;j<7;j++)for(int i=0;i<5;i++)if(FONTE[k].l[j]&(16>>i))ret(x+i*e,y+j*e,e,e,c);
}

static void texto(const char*s,int y,int e,u16 c){int n=0;while(s[n])n++;escreve(s,120-(n*6*e-e)/2,y,e,c);}
static void numero(int v,int cx,int y,int e,u16 c){char t[3]={'0'+v/10,'0'+v%10,0};escreve(v<10?t+1:t,cx-(v<10?5*e:11*e)/2,y,e,c);}

// ---------- desenhos 12x12 ----------
static u16 cor(char c){switch(c){case 'k':return PRETO;case 'w':return BRANCO;case 'r':return VERMELHO;case 'o':return LARANJA;case 'y':return AMARELO;
 case 'g':return VERDE;case 'c':return CIANO;case 'b':return AZUL;case 'p':return ROXO;case 'm':return ROSA;case 'n':return MARROM;case 's':return PELE;default:return CINZA;}}
enum{ESTRELA,MACA,CORACAO,BOLO,GATO,FLOR,BOLA,CARRO,CORUJA,BANANA,PINCEL,NOTA,BICHO,COBRA,EU,CARTA,OVO,LEITE,PEIXE,MORANGO};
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
{".kkkkkkkkkk.","kppppppppppk","kpppwwwwpppk","kppwwppwwppk","kppppppwwppk","kpppppwwpppk","kppppwwppppk","kppppppppppk","kppppwwppppk","kppppwwppppk","kppppppppppk",".kkkkkkkkkk."},
{"....kkkk....","...kwwwwk...","..kwwwwwwk..","..kwwwwwwk..",".kwwwwwwwwk.",".kwwwwwwwwk.","kwwwwwwwwwwk","kwwwwwwwwwwk","kwwwwwwwwwwk",".kwwwwwwwwk.","..kkwwwwkk..","....kkkk...."},
{"....kkkk....","....kbbk....","...kkkkkk...","..kwwwwwwk..",".kwwwwwwwwk.",".kwbbbbbbwk.",".kwbwwwwbwk.",".kwbbbbbbwk.",".kwwwwwwwwk.",".kwwwwwwwwk.",".kwwwwwwwwk.",".kkkkkkkkkk."},
{"............","............","....kkkk....","k..kooooook.","kk.koooookok","kokooooooooo","kooooooooooo","kk.kooooooo.","k..kooooook.","....kkkkk...","............","............"},
{"....gg.g....","..ggggggg...","...ggggg....","..krrrrrrk..",".krryrrryrk.",".krrrrrrrrk.",".kryrrryrrk.","..krrrrrrk..","..krryrryk..","...krrrrk...","....krrk....",".....kk....."}};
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
volatile int vitorias;
static int festa(void){
 vitorias++;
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
   fy+=KID==2?3:KID==0?2:1;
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
 const int n=PARES*2,col=KID==1?4:4,lin=n/col,w=44,h=lin>3?37:46;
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
  signed char cx[16],cy[16];int len=3,dx=1,dy=0,ndx=1,ndy=0,fx=14,fy=5,t=0,comeu=0;
  for(int i=0;i<16;i++){cx[i]=5-(i<3?i:2);cy[i]=5;}
  while(comeu<12){
   mostra();if(saiu())return;
   if((apertou&DIR)&&!dx){ndx=1;ndy=0;}if((apertou&ESQ)&&!dx){ndx=-1;ndy=0;}
   if((apertou&CIMA)&&!dy){ndx=0;ndy=-1;}if((apertou&BAIXO)&&!dy){ndx=0;ndy=1;}
   if(++t>=ESPERA){t=0;dx=ndx;dy=ndy;
    for(int i=15;i>0;i--){cx[i]=cx[i-1];cy[i]=cy[i-1];}
    cx[0]=(cx[0]+dx+20)%20;cy[0]=(cy[0]+dy+12)%12;
    if(cx[0]==fx&&cy[0]==fy){len++;comeu++;musica(PONTO);fx=sorte(20);fy=sorte(12);}
   }
   ret(0,0,240,16,C(20,25,14));ret(0,16,240,144,C(24,29,18));
   ico(MACA,fx*12,16+fy*12,1);
   for(int i=len-1;i>=0;i--)caixa(cx[i]*12,16+cy[i]*12,12,12,i?VERDE:C(3,15,4));
   ret(cx[0]*12+2,18+cy[0]*12,3,3,BRANCO);ret(cx[0]*12+7,18+cy[0]*12,3,3,BRANCO);
   for(int i=0;i<12;i++)caixa(21+i*17,3,14,10,i<comeu?TEMA:BRANCO);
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

// ---------- 8: labirinto ----------
#if KID==0
#define LW 17
#define LH 11
#define LT 13
#elif KID==1
#define LW 11
#define LH 9
#define LT 16
#else
#define LW 19
#define LH 13
#define LT 12
#endif
static char lab[LH][LW];
static void cava(void){
 static short pilha[LW*LH];int topo=0;
 for(int y=0;y<LH;y++)for(int x=0;x<LW;x++)lab[y][x]=1;
 lab[1][1]=0;pilha[topo++]=LW+1;
 while(topo){
  int x=pilha[topo-1]%LW,y=pilha[topo-1]/LW,op[4],n=0;
  static const signed char d[4][2]={{1,0},{-1,0},{0,1},{0,-1}};
  for(int i=0;i<4;i++){int a=x+2*d[i][0],b=y+2*d[i][1];if(a>0&&b>0&&a<LW&&b<LH&&lab[b][a])op[n++]=i;}
  if(!n){topo--;continue;}
  int i=op[sorte(n)];lab[y+d[i][1]][x+d[i][0]]=0;x+=2*d[i][0];y+=2*d[i][1];lab[y][x]=0;pilha[topo++]=y*LW+x;
 }
}
static void labirinto(void){
 for(;;){
  for(int k=0;k<3;k++){
   int x=1,y=1,rep=0;cava();
   while(x!=LW-2||y!=LH-2){
    alvo[0]=x;alvo[1]=y;
    mostra();if(saiu())return;
    int t=apertou;if(segura&(DIR|ESQ|CIMA|BAIXO)){if(++rep>6){t=segura;rep=3;}}else rep=0;
    int nx=x+((t&DIR)?1:(t&ESQ)?-1:0),ny=y+((t&BAIXO)?1:(t&CIMA)?-1:0);
    if(nx!=x)ny=y;
    if((nx!=x||ny!=y)&&!lab[ny][nx]){x=nx;y=ny;toca(2);}
    int ox=120-LW*LT/2,oy=80-LH*LT/2;
    ret(0,0,240,160,FUNDO);
    for(int j=0;j<LH;j++)for(int i=0;i<LW;i++)if(lab[j][i])ret(ox+i*LT,oy+j*LT,LT,LT,TEMA);
    ico(ESTRELA,ox+(LW-2)*LT+(LT-12)/2,oy+(LH-2)*LT+(LT-12)/2,1);
    ico(EU,ox+x*LT+(LT-12)/2,oy+y*LT+(LT-12)/2,1);
   }
   musica(PONTO);
  }
  if(festa())return;
 }
}

// ---------- 9: contar ----------
static void contar(void){
 static const int COISA[6]={MACA,GATO,FLOR,ESTRELA,PEIXE,BOLA};
 for(;;){
  for(int k=0;k<5;k++){
   int lin,col;
#if KID==2
   lin=2+sorte(3);col=2+sorte(4);int certo=lin*col;
#else
   int certo=1+sorte(KID==1?7:12);lin=certo>5?2:1;col=5;
#endif
   int coisa=COISA[sorte(6)],op[3],onde=sorte(3),cur=0,dif=1+sorte(2);
   for(int i=0;i<3;i++)op[i]=certo+(i-onde)*dif;
   if(op[0]<1)for(int i=0;i<3;i++)op[i]=certo+(i-onde+3)%3;
   for(;;){
    alvo[0]=cur;alvo[1]=op[0]==certo?0:op[1]==certo?1:2;alvo[2]=0;
    mostra();if(saiu())return;
    if(apertou&DIR)cur=(cur+1)%3;if(apertou&ESQ)cur=(cur+2)%3;
    if(apertou&A){if(op[cur]==certo)break;musica(NAO);}
    ret(0,0,240,160,FUNDO);
    int n=KID==2?lin*col:certo,porlin=KID==2?col:5;
    for(int i=0;i<n;i++)ico(coisa,120-porlin*13+i%porlin*26+1,6+i/porlin*25,2);
#if KID==2
    {char c[4]={'0'+lin,'X','0'+col,0};escreve(c,6,50,2,PRETO);}
#endif
    for(int i=0;i<3;i++){int x=30+i*64;caixa(x,112,52,40,BRANCO);numero(op[i],x+26,121,3,PRETO);if(i==cur)moldura(x-3,109,58,46,TEMA);}
   }
   musica(PONTO);
  }
  if(festa())return;
 }
}

// ---------- 10: vestir ----------
static void boneco(const int*v){
 static const u16 T[6]={ROSA,ROXO,AZUL,VERDE,AMARELO,VERMELHO},CAB[3]={MARROM,PRETO,LARANJA};
 u16 cab=CAB[v[0]],roupa=T[v[1]],pe=T[v[2]];
 const int x=150;
#if KID!=1
 elipse(x,44,30,32,cab);caixa(x-32,50,13,34,cab);caixa(x+19,50,13,34,cab);
#endif
 elipse(x,48,22,24,PELE);
 elipse(x,28,23,9,cab);
 ret(x-11,45,5,6,PRETO);ret(x+6,45,5,6,PRETO);ret(x-7,61,14,3,VERMELHO);ret(x-15,56,5,3,ROSA);ret(x+10,56,5,3,ROSA);
 ret(x-5,70,10,8,PELE);
 caixa(x-18,76,36,34,roupa);ret(x-32,78,14,9,roupa);ret(x+18,78,14,9,roupa);ret(x-32,87,9,22,PELE);ret(x+23,87,9,22,PELE);
#if KID==1
 ret(x-18,108,36,14,AZUL);ret(x-18,122,14,20,AZUL);ret(x+4,122,14,20,AZUL);
#else
 for(int i=0;i<24;i++)ret(x-18-i/2,104+i,36+i,1,roupa);
 ret(x-14,128,9,16,PELE);ret(x+5,128,9,16,PELE);
#endif
 caixa(x-20,142,18,10,pe);caixa(x+2,142,18,10,pe);
 if(v[3]==1){ret(x-16,14,32,8,AMARELO);for(int i=0;i<3;i++)ret(x-16+i*13,6,6,9,AMARELO);ret(x-3,16,6,4,VERMELHO);}
 if(v[3]==2){
#if KID==1
  caixa(x-22,12,44,16,VERMELHO);ret(x+8,24,28,6,VERMELHO);
#else
  elipse(x-12,22,10,7,VERMELHO);elipse(x+12,22,10,7,VERMELHO);ret(x-4,18,8,9,ROSA);
#endif
 }
 if(v[3]==3){moldura(x-16,41,15,14,PRETO);moldura(x+1,41,15,14,PRETO);ret(x-2,46,4,3,PRETO);}
}
static void vestir(void){
 static const int MAX[4]={3,6,6,4};
 int v[4]={0,KID==1?2:0,5,0},lin=1;
 for(;;){
  mostra();if(saiu())return;
  if(apertou&BAIXO)lin=(lin+1)%4;if(apertou&CIMA)lin=(lin+3)%4;
  if(apertou&DIR){v[lin]=(v[lin]+1)%MAX[lin];toca(v[lin]);}if(apertou&ESQ){v[lin]=(v[lin]+MAX[lin]-1)%MAX[lin];toca(v[lin]);}
  if(apertou&A){if(festa())return;}
  ret(0,0,240,160,FUNDO);ret(0,152,240,8,VERDE);
  boneco(v);
  static const char*const NOMES[4]={"CABELO","ROUPA","SAPATO","ENFEITE"};
  for(int i=0;i<4;i++){int y=12+i*36;caixa(6,y,78,28,i==lin?TEMA:BRANCO);escreve(NOMES[i],12,y+10,1,PRETO);if(i==lin){escreve("_",64,y+8,1,PRETO);numero(v[i]+1,70,y+10,1,PRETO);}}
 }
}

// ---------- 11: bolo ----------
static void bolo(void){
 static const int ING[5]={OVO,LEITE,MORANGO,BANANA,MACA};
 const int n=KID==1?3:KID==2?6:5;
 for(;;){
  for(int k=0;k<3;k++){
   int rec[6],feito=0,cur=0,ver=KID==2?90:KID==0?150:0,t=0;
   for(int i=0;i<n;i++)rec[i]=sorte(5);
   while(feito<n){
    alvo[0]=cur;alvo[1]=rec[feito];alvo[2]=0;
    mostra();if(saiu())return;t++;
    if(apertou&DIR)cur=(cur+1)%5;if(apertou&ESQ)cur=(cur+4)%5;
    if(apertou&B)ver=t+60;
    if(apertou&A){if(cur==rec[feito]){feito++;musica(PONTO);}else musica(NAO);}
    ret(0,0,240,160,FUNDO);
    for(int i=0;i<n;i++){int x=120-n*17+i*34;caixa(x,6,32,32,i<feito?TEMA:BRANCO);
     if(!ver||t<ver||i<feito)ico(ING[rec[i]],x+4,10,2);else escreve("?",x+11,15,2,PRETO);
     if(i==feito)moldura(x-1,5,34,34,PRETO);}
    elipse(120,80,52,24,MARROM);elipse(120,72,50,10,AMARELO);ico(EU,16,60,4);
    for(int i=0;i<feito;i++)ico(ING[rec[i]],76+i*15,64,1);
    for(int i=0;i<5;i++){int x=10+i*45;caixa(x,112,40,40,BRANCO);ico(ING[i],x+2,114,3);if(i==cur)moldura(x-3,109,46,46,TEMA);}
   }
   for(int q=0;q<45;q++){ret(0,0,240,160,FUNDO);ico(BOLO,84,40-(q/5%2)*4,6);mostra();if(saiu())return;}
  }
  if(festa())return;
 }
}

// ---------- 12: corrida ----------
static void corrida(void){
 const int vel=KID==1?4:KID==2?7:5;
 for(;;){
  int pista=1,x=112,n=0,oy=-30,op=sorte(3),cone=0,bate=0,t=0;
  while(n<10){
   alvo[0]=pista;alvo[1]=op;alvo[2]=cone;
   mostra();if(saiu())return;t+=bate?0:vel;
   if((apertou&DIR)&&pista<2)pista++;if((apertou&ESQ)&&pista>0)pista--;
   int quer=60+pista*52;x+=quer>x?(quer-x>13?13:quer-x):(x-quer>13?-13:quer-x);
   if(bate)bate--;else oy+=vel;
   if(oy>92&&oy<130&&op==pista){
    if(cone){bate=20;musica(NAO);}else{n++;musica(PONTO);}
    oy=200;
   }
   if(oy>165){oy=-24;op=sorte(3);cone=sorte(3)==0;}
   ret(0,0,240,160,VERDE);ret(40,0,160,160,CINZA);
   for(int j=-1;j<5;j++){ret(91,j*40+t%40,4,22,BRANCO);ret(145,j*40+t%40,4,22,BRANCO);}
   if(cone){if(oy<165){for(int i=0;i<18;i++)ret(60+op*52+7-i/2,oy+i,i+2,1,LARANJA);ret(60+op*52-4,oy+18,26,4,LARANJA);ret(60+op*52+3,oy+9,11,3,BRANCO);}}
   else ico(ESTRELA,60+op*52-4,oy,2);
   int cx=x+(bate%4<2?0:3);
   caixa(cx-14,112,44,42,TEMA);ret(cx-18,116,6,11,PRETO);ret(cx+28,116,6,11,PRETO);ret(cx-18,140,6,11,PRETO);ret(cx+28,140,6,11,PRETO);ico(EU,cx-4,116,2);
   for(int i=0;i<10;i++)ret(208+(i%2)*14,6+i/2*14,10,10,i<n?AMARELO:BRANCO);
  }
  if(festa())return;
 }
}

// ---------- 13: siga as cores ----------
static void pads(int aceso){
 static const u16 T[4]={VERMELHO,AZUL,VERDE,AMARELO};
 static const short P[4][2]={{92,6},{160,54},{92,102},{24,54}};
 ret(0,0,240,160,C(9,7,14));
 for(int i=0;i<4;i++){int x=P[i][0],y=P[i][1];if(i==aceso)caixa(x-5,y-5,66,62,BRANCO);caixa(x,y,56,52,T[i]);}
 ico(EU,102,62,3);
}
static void siga(void){
 const int max=KID==1?4:KID==2?8:5;
 static const int TECLA[4]={CIMA,DIR,BAIXO,ESQ};static const int NOTA_[4]={0,2,4,7};
 for(;;){
  int seq[8],n=1;seq[0]=sorte(4);
  while(n<=max){
   for(int t=0;t<20+n*24;t++){
    int i=(t-20)/24,a=t>=20&&(t-20)%24<16?seq[i]:-1;
    if(t>=20&&(t-20)%24==0)toca(NOTA_[seq[i]]);
    pads(a);numero(n,222,6,2,BRANCO);alvo[0]=-1;mostra();if(saiu())return;
   }
   int i=0,luz=-1,dur=0,errou=0;
   while((i<n&&!errou)||dur){
    alvo[0]=(i<n&&!dur)?seq[i]:-1;
    mostra();if(saiu())return;
    if(dur)dur--;else luz=-1;
    for(int d=0;d<4&&!errou&&i<n;d++)if(apertou&TECLA[d]){
     luz=d;dur=6;if(d==seq[i]){toca(NOTA_[d]);i++;}else{musica(NAO);errou=1;}
     break;
    }
    pads(luz);numero(n,222,6,2,BRANCO);
   }
   if(!errou){musica(PONTO);if(n<max)seq[n]=sorte(4);n++;}
  }
  if(festa())return;
 }
}

// ---------- 14: pescar ----------
static void pescar(void){
 for(;;){
  int x=110,anzol=0,desce=0,preso=0,n=0,fx[3],fy[3]={70,100,130},dir[3],v=KID==2?3:KID==1?1:2;
  for(int i=0;i<3;i++){fx[i]=sorte(216);dir[i]=i%2?1:-1;}
  while(n<8){
   alvo[0]=x+24;alvo[1]=fx[1];alvo[2]=desce||anzol||preso;alvo[3]=dir[1]*v;
   mostra();if(saiu())return;
   if(!desce&&!anzol){if(segura&DIR)x+=3;if(segura&ESQ)x-=3;if(x<0)x=0;if(x>200)x=200;if(apertou&A){desce=1;toca(4);}}
   if(desce){anzol+=5;if(anzol>=96)desce=0;}else if(anzol){anzol-=5;if(anzol<=0){anzol=0;if(preso){preso=0;n++;musica(PONTO);}}}
   for(int i=0;i<3;i++){fx[i]+=dir[i]*v;if(fx[i]<-24)fx[i]=240;if(fx[i]>240)fx[i]=-24;
    if(!preso&&anzol&&x+24>fx[i]&&x+24<fx[i]+24&&44+anzol>fy[i]&&44+anzol<fy[i]+24){preso=1;desce=0;fx[i]=dir[i]>0?-24:240;toca(7);}}
   ret(0,0,240,44,C(20,27,31));ret(0,44,240,116,C(5,14,24));
   ico(EU,x,12,2);caixa(x-6,36,40,12,MARROM);
   ret(x+24,24,1,20+anzol,PRETO);caixa(x+22,43+anzol,5,6,CINZA);
   if(preso)ico(PEIXE,x+13,46+anzol,2);
   for(int i=0;i<3;i++)ico(PEIXE,fx[i],fy[i],2);
   for(int i=0;i<8;i++)ico(PEIXE,116+i*15,2,1);for(int i=n;i<8;i++)ret(116+i*15,2,12,12,C(20,27,31));
  }
  if(festa())return;
 }
}

// ---------- 15: cadê o bichinho ----------
static void cade(void){
 static const int QUEM[3]={GATO,CORUJA,BICHO};
 const int fica=KID==1?65:KID==2?24:40;
 for(;;){
  int cur=0,onde=sorte(6),t=0,n=0,quem=QUEM[sorte(3)];
  while(n<10){
   alvo[0]=cur;alvo[1]=onde;alvo[2]=3;
   mostra();if(saiu())return;t++;
   if(apertou&DIR)cur=cur/3*3+(cur+1)%3;if(apertou&ESQ)cur=cur/3*3+(cur+2)%3;if(apertou&(CIMA|BAIXO))cur=(cur+3)%6;
   int pegou=(apertou&A)&&cur==onde;
   if(pegou){n++;musica(PONTO);}
   if(pegou||t>fica){int q=sorte(5);onde=q>=onde?q+1:q;t=0;quem=QUEM[sorte(3)];}
   ret(0,0,240,160,C(18,27,13));
   for(int i=0;i<6;i++){int x=20+i%3*76,y=24+i/3*68;
    elipse(x+24,y+42,30,12,MARROM);elipse(x+24,y+40,22,7,PRETO);
    if(i==onde)ico(quem,x+6,y+6,3);
    if(i==cur)moldura(x-8,y,64,58,BRANCO);}
   for(int i=0;i<10;i++)caixa(20+i*20,3,16,9,i<n?TEMA:BRANCO);
  }
  if(festa())return;
 }
}

// ---------- 16: letras ----------
static const struct{int ico;const char*p;}PAL[]={{MACA,"MACA"},{GATO,"GATO"},{BOLA,"BOLA"},{FLOR,"FLOR"},{BOLO,"BOLO"},{CARRO,"CARRO"},
 {PEIXE,"PEIXE"},{OVO,"OVO"},{LEITE,"LEITE"},{BANANA,"BANANA"},{ESTRELA,"ESTRELA"},{CORUJA,"CORUJA"},{COBRA,"COBRA"},{MORANGO,"MORANGO"},{NOTA,"NOTA"}};
static void letras(void){
 const int nop=KID==1?3:4;
 for(;;){
  for(int k=0;k<5;k++){
   int q=sorte(15),tam=0;const char*p=PAL[q].p;while(p[tam])tam++;
   int feito=0,fim=KID==2?tam:1;
   while(feito<fim){
    char op[4];int cur=0,certo=sorte(nop);
    for(int i=0;i<nop;i++){
     char c;int rep;
     do{c="ABCEFGLMNOPRT"[sorte(13)];rep=c==p[feito];for(int j=0;j<i;j++)rep|=op[j]==c;}while(rep);
     op[i]=i==certo?p[feito]:c;
    }
    for(;;){
     alvo[0]=cur;alvo[1]=certo;alvo[2]=0;
     mostra();if(saiu())return;
     if(apertou&DIR)cur=(cur+1)%nop;if(apertou&ESQ)cur=(cur+nop-1)%nop;
     if(apertou&A){if(cur==certo)break;musica(NAO);}
     char mostrada[10];for(int i=0;i<=tam;i++)mostrada[i]=p[i];
     if(KID==2)for(int i=feito;i<tam;i++)mostrada[i]='_';else mostrada[0]='_';
     ret(0,0,240,160,FUNDO);ico(PAL[q].ico,90,6,5);
     texto(mostrada,78,3,PRETO);
     for(int i=0;i<nop;i++){int x=120-nop*28+i*56+4;char c[2]={op[i],0};caixa(x,112,48,40,BRANCO);escreve(c,x+17,121,3,PRETO);if(i==cur)moldura(x-3,109,54,46,TEMA);}
    }
    feito++;toca(feito%8);
   }
   musica(PONTO);
   for(int t=0;t<40;t++){ret(0,0,240,160,FUNDO);ico(PAL[q].ico,90,14,5);texto(p,96,4,TEMA);mostra();if(saiu())return;}
  }
  if(festa())return;
 }
}

#if KID==0
// ---------- ferramentas dos jogos da Malu ----------
static int escolhe(int cur,int n){if(apertou&DIR){cur=(cur+1)%n;toca(2);}if(apertou&ESQ){cur=(cur+n-1)%n;toca(2);}return cur;}
static void opcoes(int n,int cur){for(int i=0;i<n;i++){int x=120-n*30+i*60+6;caixa(x,110,48,44,BRANCO);if(i==cur)moldura(x-3,107,54,50,TEMA);}}
static int opx(int n,int i){return 120-n*30+i*60+6;}
static void pontinhos(int feitos,int n){for(int i=0;i<n;i++)caixa(120-n*7+i*14,2,10,6,i<feitos?TEMA:BRANCO);}
static void tres_numeros(int certo,int*op,int*onde){*onde=sorte(3);for(int i=0;i<3;i++)op[i]=certo+i-*onde;if(op[0]<1)for(int i=0;i<3;i++)op[i]=certo+(i-*onde+3)%3;*onde=op[0]==certo?0:op[1]==certo?1:2;}
static void embaralha(int*v,int n){for(int i=n-1;i>0;i--){int j=sorte(i+1),t=v[i];v[i]=v[j];v[j]=t;}}
static void sombra(int k,int x,int y,int e,u16 c){for(int j=0;j<12;j++){const char*l=ICO[k][j];for(int i=0;i<12&&l[i];i++)if(l[i]!='.')ret(x+i*e,y+j*e,e,e,c);}}

// ---------- continue o enfeite ----------
static void sequencia(void){
 static const int F[6]={CORACAO,ESTRELA,FLOR,MACA,BOLA,PEIXE};
 static const char*const PAD[5]={"AB","AAB","ABB","ABC","AABB"};
 for(;;){
  for(int k=0;k<6;k++){
   int f[6]={0,1,2,3,4,5};embaralha(f,6);
   const char*pd=PAD[k<1?0:1+sorte(4)];int per=0;while(pd[per])per++;
   int certo=pd[7%per]-'A',onde=sorte(3),op[3],cur=0;
   for(int i=0;i<3;i++)op[i]=(certo+i-onde+3)%3;
   for(;;){
    alvo[0]=cur;alvo[1]=onde;alvo[2]=0;
    mostra();if(saiu())return;cur=escolhe(cur,3);
    if(apertou&A){if(cur==onde)break;musica(NAO);}
    ret(0,0,240,160,FUNDO);pontinhos(k,6);
    for(int i=0;i<8;i++){int x=1+i*30;caixa(x,40,28,32,BRANCO);if(i<7)ico(F[f[pd[i%per]-'A']],x+2,44,2);else escreve("?",x+9,49,2,PRETO);}
    opcoes(3,cur);for(int i=0;i<3;i++)ico(F[f[op[i]]],opx(3,i)+6,114,3);
   }
   musica(PONTO);
  }
  if(festa())return;
 }
}

// ---------- somar ----------
static void somar(void){
 for(;;){
  for(int k=0;k<6;k++){
   int a=1+sorte(5),b=1+sorte(5),op[3],onde,cur=0;tres_numeros(a+b,op,&onde);
   for(;;){
    alvo[0]=cur;alvo[1]=onde;alvo[2]=0;
    mostra();if(saiu())return;cur=escolhe(cur,3);
    if(apertou&A){if(cur==onde)break;musica(NAO);}
    ret(0,0,240,160,FUNDO);pontinhos(k,6);
    for(int i=0;i<a;i++)ico(MACA,8+(i%3)*30,18+i/3*28,2);
    for(int i=0;i<b;i++)ico(MACA,148+(i%3)*30,18+i/3*28,2);
    escreve("+",112,28,3,PRETO);numero(a,50,80,3,TEMA);numero(b,190,80,3,TEMA);
    opcoes(3,cur);for(int i=0;i<3;i++)numero(op[i],opx(3,i)+24,122,3,PRETO);
   }
   musica(PONTO);
  }
  if(festa())return;
 }
}

// ---------- ache a sombra ----------
static void sombras(void){
 static const int F[10]={GATO,CORUJA,BICHO,PEIXE,CARRO,FLOR,BOLO,MACA,MORANGO,CORACAO};
 for(;;){
  for(int k=0;k<6;k++){
   int f[10]={0,1,2,3,4,5,6,7,8,9};embaralha(f,10);
   int onde=sorte(3),cur=0;
   for(;;){
    alvo[0]=cur;alvo[1]=onde;alvo[2]=0;
    mostra();if(saiu())return;cur=escolhe(cur,3);
    if(apertou&A){if(cur==onde)break;musica(NAO);}
    ret(0,0,240,160,FUNDO);pontinhos(k,6);
    caixa(84,16,72,72,BRANCO);ico(F[f[onde]],90,22,5);
    opcoes(3,cur);for(int i=0;i<3;i++)sombra(F[f[i]],opx(3,i)+6,114,3,PRETO);
   }
   musica(PONTO);
  }
  if(festa())return;
 }
}

// ---------- qual é diferente ----------
static void diferente(void){
 static const int P[6][2]={{GATO,BICHO},{MACA,MORANGO},{ESTRELA,FLOR},{CORUJA,GATO},{BOLO,LEITE},{OVO,BOLA}};
 for(;;){
  for(int k=0;k<6;k++){
   int q=sorte(6),troca_=sorte(2),onde=sorte(15),cur=0;
   for(;;){
    alvo[0]=cur;alvo[1]=onde;alvo[2]=5;
    mostra();if(saiu())return;
    if(apertou&DIR)cur=cur/5*5+(cur+1)%5;if(apertou&ESQ)cur=cur/5*5+(cur+4)%5;
    if(apertou&BAIXO)cur=(cur+5)%15;if(apertou&CIMA)cur=(cur+10)%15;
    if(apertou&A){if(cur==onde)break;musica(NAO);}
    ret(0,0,240,160,FUNDO);pontinhos(k,6);
    for(int i=0;i<15;i++){int x=10+i%5*45,y=12+i/5*49;caixa(x,y,40,44,BRANCO);ico(P[q][(i==onde)^troca_],x+8,y+10,2);if(i==cur)moldura(x-2,y-2,44,48,TEMA);}
   }
   musica(PONTO);
  }
  if(festa())return;
 }
}

// ---------- sorveteria ----------
static void sorvete(void){
 static const u16 S[5]={ROSA,MARROM,AMARELO,VERDE,ROXO};
 for(;;){
  for(int k=0;k<4;k++){
   int n=k<2?3:4,quer[4],feito=0,cur=0;
   for(int i=0;i<n;i++)quer[i]=sorte(5);
   while(feito<n){
    alvo[0]=cur;alvo[1]=quer[feito];alvo[2]=0;
    mostra();if(saiu())return;cur=escolhe(cur,5);
    if(apertou&A){if(cur==quer[feito]){feito++;toca(feito+2);}else musica(NAO);}
    ret(0,0,240,160,FUNDO);pontinhos(k,4);
    caixa(148,12,80,94,BRANCO);
    for(int i=0;i<24;i++)ret(176+i/2,82+i,24-i,1,LARANJA);
    for(int i=0;i<n;i++)elipse(188,76-i*17,13,10,S[quer[i]]);
    ico(EU,8,40,4);
    for(int i=0;i<24;i++)ret(84+i/2,82+i,24-i,1,LARANJA);
    for(int i=0;i<feito;i++)elipse(96,76-i*17,13,10,S[quer[i]]);
    for(int i=0;i<5;i++){int x=10+i*45;caixa(x,112,40,40,BRANCO);elipse(x+20,132,14,13,S[i]);if(i==cur)moldura(x-3,109,46,46,PRETO);}
   }
   musica(PONTO);for(int t=0;t<30;t++){mostra();if(saiu())return;}
  }
  if(festa())return;
 }
}

// ---------- sílabas ----------
static const struct{int ico,n;const char*s[3];}SIL[]={{GATO,2,{"GA","TO"}},{BOLA,2,{"BO","LA"}},{BOLO,2,{"BO","LO"}},{MACA,2,{"MA","CA"}},
 {OVO,2,{"O","VO"}},{LEITE,2,{"LEI","TE"}},{COBRA,2,{"CO","BRA"}},{CARRO,2,{"CAR","RO"}},{PEIXE,2,{"PEI","XE"}},
 {BANANA,3,{"BA","NA","NA"}},{CORUJA,3,{"CO","RU","JA"}},{MORANGO,3,{"MO","RAN","GO"}},{ESTRELA,3,{"ES","TRE","LA"}}};
static void silabas(void){
 static const char*const OUTRAS[8]={"DA","PE","FI","MU","SO","VA","NE","TU"};
 for(;;){
  for(int k=0;k<5;k++){
   int q=sorte(13),n=SIL[q].n,feito=0,cur=0,ordem[4]={0,1,2,3},fora=sorte(4);
   const char*op[4];
   embaralha(ordem,4);
   for(int i=0;i<4;i++)op[ordem[i]]=i<n?SIL[q].s[i]:OUTRAS[(fora+i*3)%8];
   while(feito<n){
    int certo=0;for(int i=3;i>=0;i--)if(op[i]==SIL[q].s[feito])certo=i;
    // sílabas repetidas (NA NA) valem em qualquer bloco igual
    alvo[0]=cur;alvo[1]=certo;alvo[2]=0;
    mostra();if(saiu())return;cur=escolhe(cur,4);
    if(apertou&A){const char*a=op[cur],*b=SIL[q].s[feito];int i=0;while(a[i]&&a[i]==b[i])i++;
     if(a[i]==b[i]){feito++;toca(feito*2);}else musica(NAO);}
    ret(0,0,240,160,FUNDO);pontinhos(k,5);ico(SIL[q].ico,90,14,5);
    for(int i=0;i<n;i++){int x=120-n*28+i*56+3;caixa(x,80,50,22,BRANCO);escreve(i<feito?SIL[q].s[i]:"_",x+(i<feito?9:19),84,2,TEMA);}
    for(int i=0;i<4;i++){int x=8+i*57;caixa(x,112,52,40,BRANCO);escreve(op[i],x+8,125,2,PRETO);if(i==cur)moldura(x-3,109,58,46,TEMA);}
   }
   musica(PONTO);for(int t=0;t<30;t++){mostra();if(saiu())return;}
  }
  if(festa())return;
 }
}

// ---------- dentista ----------
static void dentista(void){
 for(;;){
  int suj[12],cur=0,resta=0;
  for(int i=0;i<12;i++){suj[i]=i<7;resta+=suj[i];}
  embaralha(suj,12);
  int forca=3;
  while(resta){
   int certo=cur;for(int i=0;i<12;i++)if(suj[i]){certo=i;break;}
   alvo[0]=cur;alvo[1]=certo;alvo[2]=6;
   mostra();if(saiu())return;
   if(apertou&DIR)cur=cur/6*6+(cur+1)%6;if(apertou&ESQ)cur=cur/6*6+(cur+5)%6;
   if(apertou&(CIMA|BAIXO))cur=(cur+6)%12;
   if((apertou&A)&&suj[cur]){
    toca(6);
    if(!--forca){suj[cur]=0;resta--;forca=3;musica(PONTO);}
    else if(resta<12-1){ // o bichinho foge para outro dente
     int q;do q=sorte(12);while(suj[q]);suj[cur]=0;suj[q]=1;
    }
   }
   ret(0,0,240,160,PELE);caixa(12,22,216,126,VERMELHO);caixa(30,56,180,58,C(20,3,6));
   for(int i=0;i<12;i++){int x=24+i%6*32,y=i<6?28:112;caixa(x,y,28,32,BRANCO);
    if(suj[i]){elipse(x+14,y+16,9,8,C(13,18,4));ret(x+9,y+12,3,3,PRETO);ret(x+17,y+12,3,3,PRETO);ret(x+10,y+20,9,2,PRETO);}
    if(i==cur)ico(PINCEL,x+8+(segura&A?(int)(quadro%2)*4:0),i<6?y+24:y-16,2);
    if(i==cur)moldura(x-2,y-2,32,36,CIANO);}
   for(int i=0;i<7;i++)caixa(71+i*14,3,10,10,i<7-resta?VERDE:BRANCO);
  }
  musica(PONTO);
  if(festa())return;
 }
}

// ---------- estoure os balões ----------
static void baloes(void){
 static const u16 T[4]={VERMELHO,AZUL,AMARELO,VERDE};
 for(;;){
  int x=120,y=80,n=0,quer=sorte(4),bx[5],by[5],bc[5];
  for(int i=0;i<5;i++){bx[i]=24+i*46;by[i]=70+i*28;bc[i]=sorte(4);}
  while(n<12){
   int a=-1;for(int i=0;i<5;i++)if(bc[i]==quer&&by[i]>34&&by[i]<140){a=i;break;}
   alvo[0]=x;alvo[1]=y;alvo[2]=a<0?-1:bx[a];alvo[3]=a<0?-1:by[a];
   mostra();if(saiu())return;
   if(segura&DIR)x+=5;if(segura&ESQ)x-=5;if(segura&BAIXO)y+=5;if(segura&CIMA)y-=5;
   if(x<8)x=8;if(x>232)x=232;if(y<30)y=30;if(y>150)y=150;
   for(int i=0;i<5;i++){by[i]-=1;if(by[i]<20){by[i]=180;bc[i]=sorte(4);}}
   if(apertou&A)for(int i=0;i<5;i++){int dx=x-bx[i],dy=y-by[i];
    if(dx>-15&&dx<15&&dy>-19&&dy<19){
     if(bc[i]==quer){n++;musica(PONTO);if(n%4==0)quer=(quer+1+sorte(3))%4;}else musica(NAO);
     by[i]=180;bc[i]=sorte(3)?quer:sorte(4);break;}}
   if(a<0&&quadro%30==0){int i=sorte(5);if(by[i]>140)bc[i]=quer;}
   ret(0,0,240,160,C(22,28,31));
   for(int i=0;i<5;i++){ret(bx[i],by[i]+17,1,16,PRETO);elipse(bx[i],by[i],15,19,T[bc[i]]);ret(bx[i]-7,by[i]-11,4,7,BRANCO);}
   ret(0,0,240,22,BRANCO);elipse(20,11,8,9,T[quer]);for(int i=0;i<12;i++)caixa(52+i*15,6,11,10,i<n?TEMA:CINZA);
   ret(x-10,y-1,21,3,PRETO);ret(x-1,y-10,3,21,PRETO);
  }
  if(festa())return;
 }
}

// ---------- ligue os pontos ----------
static void linha(int x0,int y0,int x1,int y1,u16 c){
 int dx=x1-x0,dy=y1-y0,n=(dx<0?-dx:dx)>(dy<0?-dy:dy)?(dx<0?-dx:dx):(dy<0?-dy:dy);
 for(int i=0;i<=n;i++)ret(x0+dx*i/n-1,y0+dy*i/n-1,3,3,c);
}
static void pontos(void){
 static const unsigned char F[3][10][2]={
  {{120,14},{137,60},{188,62},{148,92},{163,142},{120,113},{77,142},{92,92},{52,62},{103,60}},
  {{120,46},{148,22},{182,34},{188,72},{158,108},{120,142},{82,108},{52,72},{58,34},{92,22}},
  {{70,140},{70,100},{70,70},{55,70},{120,18},{185,70},{170,70},{170,140},{135,140},{105,140}}};
 static const u16 COR_[3]={AMARELO,ROSA,LARANJA};
 for(;;){
  for(int f=0;f<3;f++){
   int ordem[10]={0,1,2,3,4,5,6,7,8,9},prox=0,cur=0;embaralha(ordem,10);
   while(prox<10){
    int certo=0;for(int i=0;i<10;i++)if(ordem[i]==prox)certo=i;
    alvo[0]=cur;alvo[1]=certo;alvo[2]=0;
    mostra();if(saiu())return;cur=escolhe(cur,10);
    if(apertou&A){if(ordem[cur]==prox){prox++;toca(prox%8);}else musica(NAO);}
    ret(0,0,240,160,BRANCO);
    for(int i=1;i<prox;i++)linha(F[f][i-1][0],F[f][i-1][1],F[f][i][0],F[f][i][1],TEMA);
    for(int i=0;i<10;i++){int x=F[f][i][0],y=F[f][i][1];elipse(x,y,8,8,i<prox?TEMA:CINZA);numero(i+1,x+1,y-3,1,BRANCO);}
    {int a=ordem[cur];moldura(F[f][a][0]-12,F[f][a][1]-12,25,25,PRETO);}
   }
   musica(PONTO);
   for(int t=0;t<45;t++){ret(0,0,240,160,BRANCO);for(int i=0;i<10;i++){int j=(i+1)%10;linha(F[f][i][0],F[f][i][1],F[f][j][0],F[f][j][1],COR_[f]);}ico(f==0?ESTRELA:f==1?CORACAO:EU,96,60,4);mostra();if(saiu())return;}
  }
  if(festa())return;
 }
}

// ---------- quebra-cabeça ----------
static const char*const CENA[3][12]={
 {"ccccccccccyy","cwwcccccccyy","ccccckccccccc","cmccmmmccmcc","mmmcmmmcmmmc","pppcpppcpppc","pwpppppppwpc","pppppkkppppc","pppppkkppppc","pppppnnppppc","ggggggnggggg","ggyggnngmggg"},
 {"bbbbbbbbbbbb","bwwbbbbbbbbb","bbbbbooobbbb","bbbbooooobbo","bbbooookoooo","bbbooooooooo","bbbboooooboo","bbbbbooobbbo","bgbbbbbbbbbb","bgbgbbbbbrbb","yggyyyyyrryy","yyyyyyyyyyyy"},
 {"ccrrrrrrrrcc","crooooooorcc","royyyyyyyorc","oyggggggyyor","ygbbbbbbggyo","gbccccccbbgy","bccccccccbbg","cccwwccccccc","ccwwwwcmcccc","ggggggmymggg","gggggggmgggg","ggyggggggggg"}};
static void montar(void){
 for(;;){
  for(int f=0;f<3;f++){
   int peca[9]={0,1,2,3,4,5,6,7,8},cur=0,um=-1,errado=9;
   do{embaralha(peca,9);errado=0;for(int i=0;i<9;i++)errado+=peca[i]!=i;}while(errado<7);
   while(errado){
    int de=0,para=0;for(int i=8;i>=0;i--)if(peca[i]!=i)para=i;for(int i=0;i<9;i++)if(peca[i]==para)de=i;
    alvo[0]=cur;alvo[1]=um<0?de:para;alvo[2]=3;
    mostra();if(saiu())return;
    if(apertou&DIR)cur=cur/3*3+(cur+1)%3;if(apertou&ESQ)cur=cur/3*3+(cur+2)%3;
    if(apertou&BAIXO)cur=(cur+3)%9;if(apertou&CIMA)cur=(cur+6)%9;
    if(apertou&A){if(um<0){um=cur;toca(3);}else{int t=peca[um];peca[um]=peca[cur];peca[cur]=t;um=-1;toca(5);errado=0;for(int i=0;i<9;i++)errado+=peca[i]!=i;}}
    ret(0,0,240,160,FUNDO);
    for(int i=0;i<9;i++){int x=14+i%3*50,y=7+i/3*50,q=peca[i];
     for(int j=0;j<4;j++)for(int c=0;c<4;c++)ret(x+c*12,y+j*12,12,12,cor(CENA[f][q/3*4+j][q%3*4+c]));
     if(i==um)moldura(x,y,48,48,PRETO);}
    moldura(12+cur%3*50,5+cur/3*50,52,52,TEMA);
    caixa(174,46,60,66,BRANCO);
    for(int j=0;j<12;j++)for(int c=0;c<12;c++)ret(180+c*4,55+j*4,4,4,cor(CENA[f][j][c]));
   }
   musica(VIVA);
   for(int t=0;t<50;t++){ret(0,0,240,160,FUNDO);for(int j=0;j<12;j++)for(int c=0;c<12;c++)ret(48+c*12,8+j*12,12,12,cor(CENA[f][j][c]));mostra();if(saiu())return;}
  }
  if(festa())return;
 }
}
#endif

// ---------- menu ----------
int main(void){
 REG(0x04000000)=0x0404;REG(0x0400010A)=0x83;REG(0x04000204)=0x4317;som_liga();
 static const struct{const char*nome;int icone;void(*joga)(void);}J[]={
  {"PULAR",ESTRELA,pular},{"PEGAR",MACA,pegar},{"PINTAR",PINCEL,pintar},{"PIANO",NOTA,piano},
  {"MEMORIA",CARTA,memoria},{"COBRINHA",COBRA,cobrinha},{"BICHINHO",BICHO,bichinho},{"LABIRINTO",EU,labirinto},
  {"CONTAR",OVO,contar},{"VESTIR",CORACAO,vestir},{"BOLO",BOLO,bolo},{"CORRIDA",CARRO,corrida},
  {"CORES",FLOR,siga},{"PESCAR",PEIXE,pescar},{"ACHAR",GATO,cade},{"LETRAS",CORUJA,letras},
#if KID==0
  {"SEQUENCIA",CORACAO,sequencia},{"SOMAR",MACA,somar},{"SOMBRA",GATO,sombras},{"DIFERENTE",MORANGO,diferente},
  {"SORVETE",BOLO,sorvete},{"SILABAS",BANANA,silabas},{"DENTISTA",PINCEL,dentista},{"BALOES",BOLA,baloes},
  {"PONTOS",ESTRELA,pontos},{"MONTAR",FLOR,montar},
#endif
 };
 const int nj=sizeof J/sizeof *J,np=(nj+7)/8;
 int cur=0;musica(VIVA);
 for(;;){
  mostra();
  alvo[0]=cur;
  if(apertou&DIR){cur=(cur+1)%nj;toca(cur%8);}if(apertou&ESQ){cur=(cur+nj-1)%nj;toca(cur%8);}
  if(apertou&(BAIXO|CIMA)){int v=cur/8*8+(cur+4)%8;if(v<nj)cur=v;toca(cur%8);}
  if(apertou&(L|R)){cur=(cur/8+((apertou&R)?1:np-1))%np*8;toca(7);}
  if(apertou&A){J[cur].joga();musica(PONTO);continue;}
  ret(0,0,240,160,FUNDO);texto(TITULO,6,2,TEMA);
  for(int i=0;i<8&&cur/8*8+i<nj;i++){int g=cur/8*8+i,x=6+i%4*58,y=26+i/4*56;
   caixa(x,y,54,50,BRANCO);
   ico(J[g].icone,x+9,y+7-(g==cur&&quadro/8%2)*3,3);
   if(g==cur)moldura(x-2,y-2,58,54,TEMA);
  }
  texto(J[cur].nome,138,2,PRETO);
  for(int i=0;i<np;i++)caixa(120-np*7+i*14,154,9,5,i==cur/8?TEMA:BRANCO);
 }
}
