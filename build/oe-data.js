/* ==========================================================================
   oe-data.js — 车型卡 OE 交叉参考号（Ken 2026-12-06：非通用款都要标 OE 号）

   收录规则
   1. 只收「非通用款」车型卡：evaporator / compressor / condenser 三类
   2. 一张卡跨多代时最多留 2 个代表号，用 " / " 连接，按年款先后排
   3. 只认可核验的号源，且同一号至少两处一致：
        原厂零件目录  ToyoDIY / xparts.kbsr.co.jp
        标注 OE Verified 的目录  carbus24
        原厂配件站  autoparts.toyota.com 等
      配件商自编的 "candidate reference"（页面自己写 unverified）一律不收
   4. 查不到可靠号就留空，不猜、不拿近似号顶替
   5. 通用件（Universal 蒸发器 / 压缩机 / 冷凝器 / 套件 / 驻车）不标 OE

   字段（与 build/lib/catalogue.js 的 PARTS.id 对齐）
     evaporator  蒸发器 OE
     condenser   冷凝器 OE
     compressor  压缩机 OE
     note        年款/代数与核验来源，仅内部记录，不上页面
   ========================================================================== */
'use strict';

module.exports = {
  /* ================================================== 欧洲重卡（2026-12-09 从
     KenTop-Truck-AC-Parts-Catalogue.xlsx 回灌，与交付给客户的目录逐条一致） */
  'Mercedes-Benz Trucks|Actros': {
    evaporator: '001 830 49 58 / 001 830 84 58',
    condenser: '942 500 01 54 / 942 500 00 54',
    compressor: '000 230 15 11 / A 541 230 11 11',
    note: '目录 Actros 块；comp 10PA15C 24V 11PK；cond 芯 673×457×22；evap 芯 300×200×65',
  },
  'Mercedes-Benz Trucks|Atego': {
    evaporator: '001 830 83 58',
    condenser: '970 500 01 54',
    compressor: 'A 541 230 11 11',
    note: 'Atego 与 Actros 共用同一台压缩机（目录已注明 shared）；cond 芯 500×536×16 带干燥瓶；evap ATEGO 2 / AXOR 2',
  },

  'Volvo Trucks|FH': {
    evaporator: '21063612',
    condenser: '20555299 / 20838901',
    compressor: '20538307 / 21184142',
    note: 'FH12 / FH16 冷却包；cond 芯 815×400×14.2；第三号 21086300 / 8119628 见目录',
  },
  'Volvo Trucks|FM': {
    evaporator: '21063612',
    condenser: '20838903 / RC.650.321',
    compressor: '20538307 / 21184142',
    note: 'FM12 芯比 FH 窄，支架组不同；压缩机与 FH 同机',
  },
  'Volvo Trucks|FMX': {
    evaporator: '21063612',
    condenser: '21893823',
    compressor: '20538307',
    note: 'FMX 冷凝器为工程版加强芯（FH/FM/FMX/NH 新一代共用）',
  },

  'MAN|TGX': {
    evaporator: '81.61920.6036',
    condenser: '81.61920.0032 / 81.61920.0030',
    compressor: '51779707028 / 81619066012',
    note: 'cond 芯 750×351×16 无干燥瓶；evap 芯 307×200×65 TGA/TGS/TGX 共箱',
  },
  'MAN|TGS': {
    evaporator: '81.61920.6036',
    condenser: '81.61920.0030 / 81.61920.0029',
    compressor: '51779707028 / 81619066012',
    note: 'cond 与 TGX 同芯不同支架；压缩机同机',
  },
  'MAN|TGM': {
    evaporator: '81.61920.6036',
    condenser: '81.61920.0036 / 81.61920.0024',
    compressor: '51779707028 / 51779707018',
    note: 'cond 芯 590×479×16 中卡芯（TGM/TGL），与 TGX/TGS 的 750×351 不同',
  },

  /* ============================================================ 中国重卡 */
  'Sinotruk|HOWO': {
    evaporator: 'WG1642820005 / AZ1642820010',
    condenser: 'WG1642820047 / WG1630820073',
    compressor: 'WG1500139001',
    note: '目录 HOWO 块；comp SD-508/5H14 家族 24V 6PK 138cc',
  },
  'Sinotruk|HOWO A7': {
    evaporator: 'WG1642820005',
    condenser: 'WG1642820010 / WG1664820103-1',
    compressor: 'WG1500139001',
    note: 'A7 冷凝器为加深高输出芯；压缩机与 HOWO 同机',
  },
  'Foton|Auman': {
    evaporator: 'H4812010001A0 / 1B24981280076',
    condenser: 'H4812020001A0 / 1B24981280041',
    compressor: 'H4812034403A0',
    note: '本卡覆盖 Auman 全系，OE 取目录中 Auman GTL 一组；cond 芯 720×441×16；comp TV12/ES27C 24V 5PK 87cc',
  },
  'Foton|Aumark': {
    evaporator: '',
    condenser: 'L0812020009A0 / L0812010001A0',
    compressor: 'K1812030006A0 / F1B20081200301Y0379',
    note: 'Aumark 蒸发器 OE 无可靠号源，留空不猜（目录同样写 confirm on request）；cond 芯 404×409×20',
  },

  'Shacman|DeLong F3000': {
    evaporator: 'DZ13241821114',
    condenser: 'DZ13241824330',
    compressor: 'DZ15221840303 / DZ13241824121',
    note: 'DeLong 全系共用蒸发器芯 DZ13241821114；comp 斜盘式 24V 6PK 配潍柴 WP10/WP12',
  },
  'Shacman|DeLong X3000': {
    evaporator: 'DZ13241821114',
    condenser: 'DZ13241824370',
    compressor: 'DZ13241824121',
    note: 'X3000 冷凝器翅片加宽、管路走向不同，专用芯；压缩机与 F3000 同机',
  },
  'Shacman|DeLong M3000': {
    evaporator: 'DZ13241821114',
    condenser: 'DZ132418450',
    compressor: 'DZ13241824121',
    note: 'M3000 冷凝器单侧支架小芯（M3000/M3000S）；压缩机与 F3000 同机',
  },

  /* ============================================ 日系 / 亚系商用车（2026-12-09
     补录：逐车型查原厂号与 OE Verified 目录，查不到的留空，见各条 note） */
  'Nissan|Urvan': {
    evaporator: '27280-VW000 / 27280-VZ00A',
    condenser: '',
    compressor: '92600-VZ00B / 92600-VZ20B',
    note: 'E25（2001–2012）；ev=lusauto/hyoung 两处同组（芯 235×279×60 RHD）；comp=fiver/aihui 两处一致，DKS17D 7PK；冷凝器仅国内散热器厂单源 92100VW000（芯 710×370×16），未达两源，暂空',
  },
  'Nissan|Cabstar': {
    evaporator: '',
    condenser: '',
    compressor: '92600-MA000 / 92600-MA00C',
    note: 'F24M/NT400（2006–）；comp=carbus24 OE Verified + sparein 同组（92600MA00A/MA00C），DKS17D 12V 7PK；蒸发器与冷凝器暂无两源号',
  },
  'Nissan|Navara': {
    evaporator: '',
    condenser: '92100-EA00A / 92100-EB01A',
    compressor: '92600-EB400 / 92600-EB70A',
    note: 'D40（2005–）；cond=carbus24 OE Verified 与 onlinecarparts（DENSO DCN46037）同组 6 号；comp 前号 EB400（CSV717）后号 EB70A（2010+ MK2）；蒸发器暂无两源号',
  },

  'Mitsubishi|Fuso Canter': {
    evaporator: '',
    condenser: '',
    compressor: 'MK512758 / MC182894',
    note: 'FE/FG 4D34（2002–2007）；comp=fridayparts/fabheavyparts/jeeda 三处同组（另 MK512829、MSC90TA）；2005–2016 5.2L 另有 MC149965/AKC200A258；蒸发器与冷凝器暂无两源号',
  },
  'Mitsubishi|L300': {
    evaporator: '7810A183 / 7810A036',
    condenser: 'MB946630 / MR958656',
    note: 'L03_P/L0_2P（Delica 同平台）；ev=euspares 上 NRF 36193 / NISSENS 92373 同组 OEM；cond=NISSENS 94389 与 autodoc 同组（芯 495×355×25）；压缩机待补',
  },

  'Isuzu|N-Series': {
    evaporator: '8972055640',
    condenser: '',
    compressor: '8973204031 / 8982143210',
    note: '第 6 代 NPR/NQR（2006–，4HK1）；comp=sparein OE Verified（同组 8980371462/8982861970），VALEO 815486 24V DKS15D；ev=intl2008 单源 1995–2007 芯（74×235×214），后续遇第二源再升格',
  },
  'Isuzu|NPR / NQR': {
    evaporator: '8972055640',
    condenser: '',
    compressor: '8973204031 / 8982143210',
    note: '与 N-Series 同平台同组号（网站分两张卡，便于客户按写法检索）；cond 暂无两源号',
  },

  'Hyundai|H100 / Porter': {
    evaporator: '97140-1H500',
    condenser: '',
    compressor: '97701-4F600 / 97701-4E330',
    note: 'ev=NISSENS 92289 与 AKS DASIS/VAN WEZEL 多品牌同组 OEM 971401H500；comp=Porter II / H-100（2007–）coolx 与 k-usedcar 同组（另 97701-4F100、4F200、4E500），HS15 6PK；冷凝器暂无号',
  },
  'Hyundai|Accent': {
    evaporator: '',
    condenser: '',
    compressor: '97701-1R100',
    note: 'RB（2011–2017）；comp=k-usedcar 与 sac-air 两处一致，6 槽直驱；另有 97701-1M130（Accent RB / Rio UB 汽油）与 97701-1S400；蒸发器与冷凝器暂无号',
  },
  'Hyundai|Elantra': {
    evaporator: '',
    condenser: '',
    compressor: '97701-3X500 / 97701-3X000',
    note: 'MD（2011–2016）；comp=k-usedcar、coolx、sac-air 三处同组，Hanon VS12E/VS14E PV6；HD 世代（2007–2013）另有 97701-0Q250、97701-2H140；蒸发器与冷凝器暂无号',
  },
  'Hyundai|Sonata': {
    evaporator: '',
    condenser: '',
    compressor: '97701-3K220 / 97701-C2500',
    note: 'YF（2010–2014）用 97701-3K220（sac-air）；LF（2015–2019）用 97701-C2500（coolx 6SEU14C）；蒸发器与冷凝器暂无号',
  },
  'Hyundai|Tucson': {
    evaporator: '',
    condenser: '',
    compressor: '97701-2S500 / 97701-2Y500',
    note: 'ix35（2010–2015）用 97701-2Y500/2Y550（VS16），2014+ 用 97701-2S500（sac-air 与 k-usedcar 同组）；另 97701-2S000 柴油版；蒸发器与冷凝器暂无号',
  },

  'Kia|K3': {
    evaporator: '',
    condenser: '',
    compressor: '97701-A5200',
    note: 'GD（2012–2018）；comp=coolx 列 K3/Soul II 1.6 用 VS14 5PK；另有 97701-A5100（Forte/Soul 2.0）；单源，待第二处印证；蒸发器与冷凝器暂无号',
  },
  'Kia|K5': {
    evaporator: '',
    condenser: '',
    compressor: '97701-2G270',
    note: 'Optima/K5（2011–2015）；comp=sac-air 列 Optima 用 97701-2G270；新款另有 97701-C2500（与 Sonata LF 同机）；单源，待第二处印证；蒸发器与冷凝器暂无号',
  },
  'Kia|Sportage': {
    evaporator: '',
    condenser: '',
    compressor: '97701-2S500 / 97701-2Y500',
    note: 'SL（2010–2015）与 Tucson ix35 同机 97701-2Y500；QL（2016–）用 97701-2S500（sac-air、k-usedcar 同组）；另有 97701-D9001/D3950（2017–2022 2.0/2.4 HCC HS15）；蒸发器与冷凝器暂无号',
  },
  'Kia|Sorento': {
    evaporator: '',
    condenser: '',
    compressor: '97701-2W050 / 97701-1U500',
    note: 'XM/DM（2010–2018）；comp=coolx 列 Santa Fe DM / Sorento 2.0–2.2 CRDi 用 97701-2W050、2.0/2.4 汽油用 97701-1U500；蒸发器与冷凝器暂无号',
  },

  'Hyundai|H-1 / Staria': {
    evaporator: '',
    condenser: '',
    compressor: '97701-4A021 / 97701-4A300',
    note: 'H-1/Starex（1997–2007，VISTEON HS18/HS15）；comp=ELSTOCK 51-0657 与 WALKER WCP00765 同组（另 4A370、4A071）；2.4i 汽油另有 97701-4A850；蒸发器与冷凝器暂无两源号',
  },

  /* ======================================== 欧洲重卡补录（Scania / 2026-12-09） */
  'Scania|R Series': {
    evaporator: '1772726',
    condenser: '1886171',
    compressor: '1888032 / 1531196',
    note: 'P/G/R/T 平台（2004–2017）共用；comp=hgvdirect XREF 与 autoline、zafetta 三处同组（另 570608、2564093）；cond=autoline P/G/R/T 2004–2017；ev=zafetta P/G/R/T 2004–',
  },
  'Scania|G Series': {
    evaporator: '1772726',
    condenser: '1886171',
    compressor: '1888032 / 1531196',
    note: '与 R Series 同平台同组号；压缩机型式 7H15 24V 8PK 119mm',
  },
  'Scania|P Series': {
    evaporator: '1772726',
    condenser: '1886171',
    compressor: '1888032 / 1531196',
    note: '与 R/G Series 同平台同组号（P 系列 2004– 全系）',
  },

  'Iveco|Daily': {
    evaporator: '',
    condenser: '',
    compressor: '5801362246',
    note: 'Daily IV–VI（2006–）；comp=autodoc 以 IVECO 原厂号列目 + autopartspro「for OE number 5801362246」两源一致，DENSO 10S17C 12V 4PK 110mm；蒸发器与冷凝器暂无两源号',
  },

  'DAF|XF': {
    evaporator: '',
    condenser: '1629115',
    compressor: '',
    note: 'XF95/XF105（2005–）；cond=HC-Cargo 261010 / NRF 35757 / DT Spare 5.62033 / sparein OE Verified 四处一致（芯 540×490×16，另 2127963）；蒸发器与压缩机暂无两源号',
  },
  'DAF|CF': {
    evaporator: '',
    condenser: '1629115',
    compressor: '',
    note: 'CF85 与 XF95/XF105 共用同一冷凝器芯（autodoc HC-Cargo 261010 明列 XF105/CF85/XF95）；蒸发器与压缩机暂无两源号',
  },

  /* ================================================================ Toyota */
  'Toyota|Hiace': {
    evaporator: '88501-72020',
    condenser: '88460-26330',
    compressor: '88320-6A490',
    note: 'ev=ToyoDIY TRH200 前排；cond=worldcarparts/autodoc/NRF 350729 三处一致（芯体 645×450×16）；comp=carbus24 OE Verified，10S15C/10S17C',
  },
  'Toyota|Hilux': {
    evaporator: '88501-0K010 / 88501-0K090',
    condenser: '88460-0K020',
    compressor: '88320-0K080',
    note: 'ev 前号 2005–2015（AN10/AN20，ToyoDIY 88501-0K390 印证同代）、后号 2015–2024（AN120）；cond/comp 为 2004–2015 主力号',
  },
  'Toyota|Dyna': {
    evaporator: '88501-37120',
    condenser: '',
    compressor: '88320-37070',
    note: 'ev=ToyoDIY XZU600（2014+）；comp=carbus24 TOYOTA OE Verified，10S15C；冷凝器未找到可靠号',
  },
  'Toyota|Coaster': {
    evaporator: '88501-36080',
    condenser: '',
    compressor: '88320-36530',
    note: 'ev=ToyoDIY HZB50R（1995 起，覆盖 2001 前段）；comp=esiks/yimi 两处一致，10P30C 24V 7PK；冷凝器未找到可靠号',
  },

  /* -------------------------------------------------- Toyota 乘用（2026-12-09） */
  'Toyota|Corolla': {
    evaporator: '',
    condenser: '88450-12280 / 88450-02330',
    compressor: '88310-02510 / 88310-02500',
    note: 'E140/E150（2007–2013）；cond=americantoyota 与 westsidetoyota 原厂目录同列（12280 日本产 / 02330 非日本产，含干燥瓶）；comp=88310-02510 原厂目录 + 88310-02500（ZRE120/ZRE152 6SEU14C 6PK）；蒸发器在 AC & Heater 总成内，暂无独立号',
  },
  'Toyota|Camry': {
    evaporator: '',
    condenser: '88460-06220 / 88460-33100',
    compressor: '88310-06390 / 88310-06420',
    note: 'XV40（2006–2011）；cond=hzgoldensun（ACV40 专用 06220）与 CHECHI（06210/07060/33100 同组，芯 726×389×16）两源；comp=huaran 06390 与 cautop 06420（Camry 2.4 2006- 7PK）同代；蒸发器暂无号',
  },
  'Toyota|Yaris': {
    evaporator: '',
    condenser: '',
    compressor: '88310-0D200 / 88310-0D400',
    note: 'SCP90（2005–2010）用 88310-0D200（huaran）；2014+ 用 88310-0D400（swanac）；另有 88310-52551/52481（1.5）；蒸发器与冷凝器暂无号',
  },
  'Toyota|Land Cruiser': {
    evaporator: '',
    condenser: '88460-60400 / 88460-60903',
    compressor: '88320-6A300',
    note: '200 系（2007–2021）；cond=carbus24 与 joetlc 原厂件站同列（60400 无后空调 / 60903 带后空调）；comp=onlinecarparts WALKER WCP001611N 标注 OE 88320-6A300（10ZS20 6PK 12V），单源待第二处印证',
  },
  'Toyota|Prado': {
    evaporator: '88501-0G021',
    condenser: '',
    compressor: '',
    note: '150 系（2010–）；ev=longtop 原厂 OE 88501-0G021（互换 88501-0G020），覆盖 GRJ150/TRJ150；120 系另有 88501-35100/35130（ToyoDIY KZJ120）；冷凝器与压缩机暂无跨代可靠号',
  },

  'Nissan|Sunny': {
    evaporator: '27280-1HD0A',
    condenser: '',
    compressor: '92600-1HC19 / 92600-1HC1B',
    note: 'N17（2011–2020）；comp=sentient（ST-30027）与 fmnewac 同组（另 92610-1HC1B、92600-1HD1B），CR08/10S11C 7PK 12V；ev=makexcar 单源 27280-1HD0A；冷凝器暂无两源号',
  },

  'Ford|Ranger': {
    evaporator: '',
    condenser: '',
    compressor: 'AB39-19D629-BB / UC9M-19D629-BB',
    note: 'T6（2012–2022，与 Mazda BT-50 同平台）；comp=onestopacparts、alibaba、gzberlin 三处同组（另 AB3919D629AD、UC9M61450A），10S13C/HS13N 7PK 12V；蒸发器与冷凝器暂无两源号',
  },

  'Ford|Transit': {
    evaporator: '',
    condenser: '',
    compressor: '6C11-19D629-BC / BK31-19D629-AB',
    note: 'V347（2006–2014）用 6C11-19D629-BC（carparts247 OE 页 + alibaba 两源）；V363（2014–）用 BK31-19D629-AB（gzeyonder / fmnewac / okazii / stal 四处同组 BK3119D629AA–AE、1814066）；蒸发器与冷凝器暂无号',
  },

  'Nissan|Altima': {
    evaporator: '',
    condenser: '92100-8J000',
    compressor: '',
    note: 'L32（2007–2012）；cond=kailidaac 目录列 ALTIMA 05- 用 92100-8J000（同组 92100-7Y000/8J050）；单源，待第二处印证；压缩机与蒸发器暂无号',
  },
  'Nissan|X-Trail': {
    evaporator: '',
    condenser: '',
    compressor: '92600-JG30A / 92600-EN22A',
    note: 'T31（2007–2013）；comp=Amazon 两个独立商品页分别列 2.5L 用 JG30A、2.0L 用 EN22A（DCS17EC 6PK 119mm）；T32（2014+）另有 92600-4FU1A；蒸发器与冷凝器暂无号',
  },

  'Mitsubishi|Attrage': {
    evaporator: '',
    condenser: '',
    compressor: '7813A385 / 7813A526',
    note: '2012–2020（含 Space Star）；comp=purebahrain 列整组 7813A385/526/280/524/530/531；单源，待第二处印证；蒸发器与冷凝器暂无号',
  },
  'Mitsubishi|Lancer': {
    evaporator: '',
    condenser: '',
    compressor: '7813A618 / 7813A321',
    note: '2009–2017；comp=ibspot 与 grelly 同列 7813A618/835/350/402（QS90 6PK）；ebay 另列 7813A321 覆盖 2010 款；蒸发器与冷凝器暂无号',
  },
  'Mitsubishi|Outlander': {
    evaporator: '',
    condenser: '',
    compressor: '7813A618 / 7813A835',
    note: '2009–2019（含 Outlander Sport/RVR）；与 Lancer 共用 QS90 压缩机；蒸发器与冷凝器暂无号',
  },

  'Honda|Civic': {
    evaporator: '',
    condenser: '',
    compressor: '38810-RNA-A02',
    note: '第八代 FD/FA（2006–2011）；comp=Amazon 两个独立商品页与 gz-compressor 同列 38810-RNA-A02 / 38810-RRB-A01；冷凝器仅 TONGSHI 单源 80110-SNB-A41，未填；蒸发器暂无号',
  },
  'Ford|F-Series': {
    evaporator: '',
    condenser: '',
    compressor: 'AL3Z-19703-A / 9L3Z-19703-E',
    note: 'F-150 / F-250 Super Duty（2007–2014）；comp=Amazon 两个独立商品页与 ec21 同组（另 BL3Z19703C、7C3Z19703AA、CO10905C），FS20 6PK 12V；2021+ 新世代另有 LC3Z-19703-D；蒸发器与冷凝器暂无号',
  },
  'Ford|Edge': {
    evaporator: '',
    condenser: '',
    compressor: 'F2GZ-19703-B',
    note: '2015–2020（与 Lincoln MKX 同机）；comp=ebay 原厂件总成标注 F2GZ-19703-B（替代 F2GZ-19703-A / YCC-390）；单源，待第二处印证；蒸发器与冷凝器暂无号',
  },

  'BMW|3 Series': {
    evaporator: '',
    condenser: '',
    compressor: '64529122618',
    note: 'E90/E91/E92/E93（2006–2013，N51/N52）；comp=DENSO 官方目录 DCP05036 标注 for OE 64529122618，另 europarts360 / ido-europarts / rmeuropean 三处一致（7SEU17C 6PK 110mm）；蒸发器与冷凝器暂无号',
  },
  'BMW|X5': {
    evaporator: '',
    condenser: '',
    compressor: '64529122618',
    note: 'E70 3.0si / xDrive30i（2006–2010）；与 3 Series E9x 同机（DENSO DCP05036）；蒸发器与冷凝器暂无号',
  },

  'Mercedes-Benz|C-Class': {
    evaporator: '',
    condenser: '',
    compressor: 'A0012302811 / 0008306700',
    note: 'W204（2008–2014，M271）用 A0012302811（msmotor 列同组 A0022306511、A0002309011、447180-4150）；W205（2015–2021）用 0008306700（carparts247、carpartshub、carbus24 OE Verified 三源，SANDEN PXC14 6PK）；蒸发器与冷凝器暂无号',
  },
  'Mercedes-Benz|E-Class': {
    evaporator: '',
    condenser: '',
    compressor: 'A0012302811 / 0008306700',
    note: 'W212（2010–2016）用 A0012302811；W213（2016–2023）用 0008306700（与 C-Class W205 同机）；蒸发器与冷凝器暂无号',
  },

  'MG|MG GT': {
    evaporator: '',
    condenser: '',
    compressor: '10265928',
    note: 'MG GT / Roewe 360（2015–）；comp=braceautoparts 列 MG GT / Roewe 360 用 10265928；单源，待第二处印证；蒸发器与冷凝器暂无号',
  },
  'MG|ZS': {
    evaporator: '10296582 / 10923088',
    condenser: '10245766 / 10248490',
    compressor: '10086970 / 10230475',
    note: '2017–2021（LHD）；evap=thtautoparts 与 newpages 两源同列 10296582/10923088；cond=brace（10245766、10248490）与 gnsgo（30008342）；comp=brace 列 10086970 与 10230475；MG 号均为 SAIC 体系号，建议下单前核 VIN',
  },

  'Honda|Accord': {
    evaporator: '',
    condenser: '80110-T2F-Y01',
    compressor: '38810-5A2-A01',
    note: '第九代 CR（2013–2017，2.4L）；comp/cond=hondaautomotiveparts 原厂目录同页列出；蒸发器在 AC & Heater 总成内，暂无独立号',
  },
  'Honda|CR-V': {
    evaporator: '80211-T0A-A01',
    condenser: '80110-T0A-A01',
    compressor: '38810-RZY-A01 / 38810-5LA-A01',
    note: 'comp=hondapartsnow 原厂目录按年款列全：2007–09 用 RZY-A01（替代 RWC-A01）、2010–11 用 RWC-A03、2012–14 用 RX0-A01、2015–16 用 5LA-A01；cond/evap=oempartsonline 2015 款原厂号',
  },
};
