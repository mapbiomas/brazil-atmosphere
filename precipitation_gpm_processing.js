// https://code.earthengine.google.com/f4bad99e17cd2415fede4451e34d5ff7 

/***************************************************************
 CÓDIGO 2

 PRODUTO HÍBRIDO DE PRECIPITAÇÃO — BRASIL
 1985–2025

 ===============================================================
 FONTES
 ===============================================================

 1985–1997:
 ERA5-Land DAILY_AGGR

 1998–2025:
 GPM IMERG V07


 ===============================================================
 GRADE ESPACIAL
 ===============================================================

 TODOS os produtos são harmonizados para a grade
 NATIVA do GPM IMERG V07.

 GPM:
 permanece em sua grade original.

 ERA5-Land:
 interpolação bilinear para a grade do GPM.


 ===============================================================
 CLIMATOLOGIA
 ===============================================================

 Normal climatológica:
 1991–2020

 Fonte híbrida direta:

 1991–1997 = ERA5-Land
 1998–2020 = GPM IMERG V07

 A climatologia está armazenada em UM ÚNICO ASSET:

 projects/mapbiomas-atmosfera/assets/
 CLIM_PREC_1991_2020_GPMgrid

 Bandas:

 prec_clim_01
 prec_clim_02
 ...
 prec_clim_12


 ===============================================================
 PRODUTOS MENSAIS
 ===============================================================

 banda 1 = precipitacao_mm

 banda 2 = anomalia_precipitacao_mm

 banda 3 = dias_sem_chuva

 banda 4 = dias_chuva_persistente


 ===============================================================
 PRODUTO ANUAL
 ===============================================================

 banda 1 = precipitacao_anual_mm

 banda 2 = anomalia_precipitacao_anual_mm

 banda 3 = dias_sem_chuva_anual

 banda 4 = dias_chuva_persistente_anual


 ===============================================================
 DIAS SEM CHUVA
 ===============================================================

 precipitação acumulada diária <= 0 mm

 ERA5-Land:
 1 observação diária esperada.

 GPM:
 48 observações de 30 minutos esperadas por dia.


 ===============================================================
 CHUVA PERSISTENTE
 ===============================================================

 Definição baseada no ATBD MapBiomas Atmosphere:

 janela móvel de 3 dias;

 precipitação acumulada >= 60 mm.

 Todos os dias pertencentes a pelo menos uma janela
 persistente são classificados como event days.

 O processamento considera janelas atravessando:

 - meses;
 - anos;
 - transição ERA5 → GPM em 01/01/1998.


 ===============================================================
 EXPORTAÇÃO
 ===============================================================

 O Brasil é utilizado como máscara:

 clipToCollection(brasil)

 A região física do GeoTIFF é uma bounding box simples.

 Pixels fora do Brasil:
 NoData.
***************************************************************/


// ============================================================
// 1) CONFIGURAÇÕES DO USUÁRIO
// ============================================================


// ------------------------------------------------------------
// ANO
//
// permitido:
// 1985 até 2025
// ------------------------------------------------------------

var ANO = 1997;


// ------------------------------------------------------------
// MÊS PARA INSPEÇÃO NO MAPA
//
// 1 = janeiro
// ...
// 12 = dezembro
// ------------------------------------------------------------

var MES_VISUALIZACAO = 1;


// ------------------------------------------------------------
// PASTA NO GOOGLE DRIVE
// ------------------------------------------------------------

var PASTA_DRIVE =
  "Precipitacao_1985_2025";


// ------------------------------------------------------------
// PREFIXO DOS ARQUIVOS
// ------------------------------------------------------------

var PREFIXO_ARQUIVO =
  "Precipitacao_Brasil";


// ------------------------------------------------------------
// ASSET MULTIBANDA DA CLIMATOLOGIA
// ------------------------------------------------------------

var ASSET_CLIM =
  "projects/mapbiomas-atmosphere/assets/CLIM_PREC_1991_2020_GPMgrid";


// ------------------------------------------------------------
// DATA DE TRANSIÇÃO ENTRE AS FONTES
// ------------------------------------------------------------

var DATA_TRANSICAO =
  ee.Date(
    "1998-01-01"
  );


// ------------------------------------------------------------
// CRITÉRIO DIA SEM CHUVA
// ------------------------------------------------------------

var LIMIAR_DIA_SEM_CHUVA =
  0;


// ------------------------------------------------------------
// CHUVA PERSISTENTE
// ------------------------------------------------------------

var LIMIAR_CHUVA_PERSISTENTE_MM =
  60;


var JANELA_CHUVA_PERSISTENTE_DIAS =
  3;


// ============================================================
// 2) VERIFICAÇÃO DO ANO
// ============================================================

if (
  ANO < 1985 ||
  ANO > 2025
) {

  throw new Error(
    "ANO deve estar entre 1985 e 2025."
  );

}


// ============================================================
// 3) FONTE PRINCIPAL DO ANO
// ============================================================

var FONTE_ANO =
  ANO < 1998
    ? "ERA5-Land"
    : "GPM IMERG V07";


print(
  "=========================================="
);

print(
  "ANO:",
  ANO
);

print(
  "FONTE PRINCIPAL:",
  FONTE_ANO
);

print(
  "=========================================="
);


// ============================================================
// 4) LIMITE TERRITORIAL DO BRASIL
// ============================================================

var brasil =
  ee.FeatureCollection(
    "FAO/GAUL/2015/level0"
  )

  .filter(
    ee.Filter.eq(
      "ADM0_NAME",
      "Brazil"
    )
  );


print(
  "Limite territorial:",
  brasil
);


// ============================================================
// 5) REGIÃO SIMPLES DE EXPORTAÇÃO
// ============================================================

/*
 O retângulo determina somente a extensão física
 do GeoTIFF.

 O Brasil é efetivamente recortado depois com:

 clipToCollection(brasil)
*/


var REGIAO_EXPORTACAO =
  ee.Geometry.Rectangle(
    [
      -74.1,
      -34.0,
      -28.5,
       5.5
    ],
    null,
    false
  );


// ============================================================
// 6) GPM IMERG V07
// ============================================================

var GPM =
  ee.ImageCollection(
    "NASA/GPM_L3/IMERG_V07"
  )

  .select(
    "precipitation"
  );


// ============================================================
// 7) GRADE NATIVA DO GPM
// ============================================================

var imagemGPMExemplo =
  ee.Image(
    GPM.first()
  );


var projecaoGPM =
  imagemGPMExemplo.projection();


var infoProjecao =
  projecaoGPM.getInfo();


var CRS_GPM =
  infoProjecao.crs;


var TRANSFORM_GPM =
  infoProjecao.transform;


print(
  "=========================================="
);

print(
  "GRADE DE REFERÊNCIA: GPM"
);

print(
  "CRS:",
  CRS_GPM
);

print(
  "Transform:",
  TRANSFORM_GPM
);

print(
  "Escala nominal:",
  projecaoGPM.nominalScale()
);

print(
  "=========================================="
);


// ============================================================
// 8) ERA5-LAND
// ============================================================

var ERA5 =
  ee.ImageCollection(
    "ECMWF/ERA5_LAND/DAILY_AGGR"
  )

  .select(
    "total_precipitation_sum"
  );


// ============================================================
// 9) CARREGAR CLIMATOLOGIA MULTIBANDA
// ============================================================

/*
 Este asset deve ser criado previamente pelo Código 1.
*/


var CLIMATOLOGIA =
  ee.Image(
    ASSET_CLIM
  );


print(
  "=========================================="
);

print(
  "CLIMATOLOGIA 1991–2020"
);

print(
  "Asset:",
  ASSET_CLIM
);

print(
  "Bandas:",
  CLIMATOLOGIA.bandNames()
);

print(
  "Projeção:",
  CLIMATOLOGIA.projection()
);

print(
  "=========================================="
);


// ============================================================
// 10) PERÍODO DO ANO
// ============================================================

var inicioAno =
  ee.Date.fromYMD(
    ANO,
    1,
    1
  );


var fimAno =
  inicioAno.advance(
    1,
    "year"
  );


// ============================================================
// 11) MESES
// ============================================================

var MESES =
  ee.List.sequence(
    1,
    12
  );


var NOMES_MESES =
  ee.List([
    "Jan",
    "Fev",
    "Mar",
    "Abr",
    "Mai",
    "Jun",
    "Jul",
    "Ago",
    "Set",
    "Out",
    "Nov",
    "Dez"
  ]);


// ============================================================
// 12) FUNÇÃO — IMAGEM MASCARADA NA GRADE GPM
// ============================================================

function imagemMascaradaGPM(nome) {

  return ee.Image.constant(
    0
  )

  .rename(
    nome
  )

  .updateMask(
    ee.Image.constant(
      0
    )
  )

  .reproject({
    crs:
      CRS_GPM,

    crsTransform:
      TRANSFORM_GPM
  });

}


// ============================================================
// 13) FUNÇÃO — PRECIPITAÇÃO DIÁRIA HÍBRIDA
// ============================================================

/*
 Para cada data:

 antes de 01/01/1998
        ↓
 ERA5-Land

 a partir de 01/01/1998
        ↓
 GPM IMERG V07


 RETORNO:

 banda 1:
 precipitacao_diaria_mm

 banda 2:
 dia_valido
*/


function criarPrecipitacaoDiaria(data) {


  data =
    ee.Date(
      data
    );


  var fimDia =
    data.advance(
      1,
      "day"
    );


  var usarERA5 =
    data
      .millis()
      .lt(
        DATA_TRANSICAO.millis()
      );


  // ==========================================================
  // ERA5-LAND
  // ==========================================================

  var dadosERA5 =
    ERA5.filterDate(
      data,
      fimDia
    );


  var nERA5 =
    dadosERA5.size();


  var precipitacaoERA5 =
    ee.Image(

      ee.Algorithms.If(

        nERA5.gt(
          0
        ),

        ee.Image(
          dadosERA5.first()
        )

        .select(
          "total_precipitation_sum"
        )

        // --------------------------------------------
        // metros → mm
        // --------------------------------------------

        .multiply(
          1000
        )

        // --------------------------------------------
        // remover pequenos valores negativos
        // --------------------------------------------

        .max(
          0
        )

        .rename(
          "precipitacao_diaria_mm"
        )

        // --------------------------------------------
        // ERA5 → grade GPM
        // --------------------------------------------

        .resample(
          "bilinear"
        )

        .reproject({
          crs:
            CRS_GPM,

          crsTransform:
            TRANSFORM_GPM
        }),

        imagemMascaradaGPM(
          "precipitacao_diaria_mm"
        )

      )

    );


  // ==========================================================
  // GPM
  // ==========================================================

  var dadosGPM =
    GPM.filterDate(
      data,
      fimDia
    );


  var nGPM =
    dadosGPM.size();


  var precipitacaoGPM =
    ee.Image(

      ee.Algorithms.If(

        nGPM.gt(
          0
        ),

        dadosGPM

          .sum()

          // mm/h × 0.5 h
          .multiply(
            0.5
          )

          .rename(
            "precipitacao_diaria_mm"
          )

          .setDefaultProjection(
            projecaoGPM
          ),

        imagemMascaradaGPM(
          "precipitacao_diaria_mm"
        )

      )

    );


  // ==========================================================
  // SELECIONAR FONTE
  // ==========================================================

  var precipitacao =
    ee.Image(

      ee.Algorithms.If(
        usarERA5,
        precipitacaoERA5,
        precipitacaoGPM
      )

    );


  // ==========================================================
  // NÚMERO DE OBSERVAÇÕES
  // ==========================================================

  var numeroObservacoes =
    ee.Number(

      ee.Algorithms.If(
        usarERA5,
        nERA5,
        nGPM
      )

    );


  // ==========================================================
  // OBSERVAÇÕES ESPERADAS
  // ==========================================================

  var observacoesEsperadas =
    ee.Number(

      ee.Algorithms.If(
        usarERA5,
        1,
        48
      )

    );


  // ==========================================================
  // VALIDADE DO DIA
  // ==========================================================

  var valido =
    numeroObservacoes.eq(
      observacoesEsperadas
    );


  var bandaValidade =
    ee.Image.constant(
      valido
    )

    .rename(
      "dia_valido"
    )

    .toByte()

    .setDefaultProjection(
      projecaoGPM
    );


  // ==========================================================
  // NOME DA FONTE
  // ==========================================================

  var fonte =
    ee.String(

      ee.Algorithms.If(
        usarERA5,
        "ERA5-Land",
        "GPM IMERG V07"
      )

    );


  return precipitacao

    .addBands(
      bandaValidade
    )

    .setDefaultProjection(
      projecaoGPM
    )

    .set({

      "data":
        data.format(
          "YYYY-MM-dd"
        ),

      "fonte":
        fonte,

      "numero_observacoes":
        numeroObservacoes,

      "observacoes_esperadas":
        observacoesEsperadas,

      "dia_valido_scalar":
        ee.Number(
          valido
        ),

      "system:time_start":
        data.millis()

    });

}


// ============================================================
// 14) PERÍODO DIÁRIO ESTENDIDO
// ============================================================

/*
 Para chuva persistente precisamos de:

 - 2 dias antes do ano;
 - 2 dias depois do ano.

 Isso garante eventos atravessando anos.
*/


var inicioEstendido =
  inicioAno.advance(
    -2,
    "day"
  );


var fimEstendido =
  fimAno.advance(
    2,
    "day"
  );


var numeroDiasEstendido =
  fimEstendido.difference(
    inicioEstendido,
    "day"
  );


var listaDiasEstendido =
  ee.List.sequence(
    0,
    numeroDiasEstendido.subtract(
      1
    )
  );


// ============================================================
// 15) COLEÇÃO DIÁRIA HÍBRIDA
// ============================================================

var precipitacaoDiariaEstendida =
  ee.ImageCollection.fromImages(

    listaDiasEstendido.map(
      function(indice) {

        indice =
          ee.Number(
            indice
          );


        var data =
          inicioEstendido.advance(
            indice,
            "day"
          );


        return criarPrecipitacaoDiaria(
          data
        );

      }
    )

  )

  .sort(
    "system:time_start"
  );


print(
  "Precipitação diária híbrida:",
  precipitacaoDiariaEstendida
);


// ============================================================
// 16) COLEÇÃO DIÁRIA SOMENTE DO ANO
// ============================================================

var precipitacaoDiariaAno =
  precipitacaoDiariaEstendida

    .filterDate(
      inicioAno,
      fimAno
    );


// ============================================================
// 17) CONTROLE DE COBERTURA MENSAL
// ============================================================

var controleCobertura =
  ee.FeatureCollection(

    MESES.map(
      function(mes) {

        mes =
          ee.Number(
            mes
          );


        var inicioMes =
          ee.Date.fromYMD(
            ANO,
            mes,
            1
          );


        var fimMes =
          inicioMes.advance(
            1,
            "month"
          );


        var colMes =
          precipitacaoDiariaAno

            .filterDate(
              inicioMes,
              fimMes
            );


        var diasEsperados =
          fimMes.difference(
            inicioMes,
            "day"
          );


        var diasValidos =
          ee.Number(

            colMes.aggregate_sum(
              "dia_valido_scalar"
            )

          );


        var obsEncontradas =
          ee.Number(

            colMes.aggregate_sum(
              "numero_observacoes"
            )

          );


        var obsEsperadas =
          ee.Number(

            colMes.aggregate_sum(
              "observacoes_esperadas"
            )

          );


        var cobertura =
          obsEncontradas

            .divide(
              obsEsperadas
            )

            .multiply(
              100
            );


        return ee.Feature(
          null,
          {

            "ano":
              ANO,

            "mes":
              mes,

            "fonte":
              FONTE_ANO,

            "dias_esperados":
              diasEsperados,

            "dias_validos":
              diasValidos,

            "observacoes_encontradas":
              obsEncontradas,

            "observacoes_esperadas":
              obsEsperadas,

            "cobertura_percentual":
              cobertura

          }
        );

      }
    )

  );


print(
  "=========================================="
);

print(
  "CONTROLE DE COBERTURA"
);

print(
  "=========================================="
);

print(
  controleCobertura
);


// ============================================================
// 18) PRECIPITAÇÃO MENSAL
// ============================================================

var precipitacaoMensal =
  ee.ImageCollection.fromImages(

    MESES.map(
      function(mes) {

        mes =
          ee.Number(
            mes
          );


        var inicioMes =
          ee.Date.fromYMD(
            ANO,
            mes,
            1
          );


        var fimMes =
          inicioMes.advance(
            1,
            "month"
          );


        var acumulado =
          precipitacaoDiariaAno

            .filterDate(
              inicioMes,
              fimMes
            )

            .select(
              "precipitacao_diaria_mm"
            )

            .sum()

            .rename(
              "precipitacao_mm"
            )

            .setDefaultProjection(
              projecaoGPM
            )

            .set({

              "ano":
                ANO,

              "mes_numero":
                mes,

              "mes":
                inicioMes.format(
                  "MM"
                ),

              "mes_nome":
                NOMES_MESES.get(
                  mes.subtract(1)
                ),

              "fonte":
                FONTE_ANO,

              "system:time_start":
                inicioMes.millis()

            });


        return acumulado;

      }
    )

  )

  .sort(
    "mes_numero"
  );


print(
  "Precipitação mensal:",
  precipitacaoMensal
);


// ============================================================
// 19) ANOMALIA MENSAL
// ============================================================

/*
 A climatologia é UMA imagem multibanda.

 Para cada mês selecionamos:

 prec_clim_01
 prec_clim_02
 ...
 prec_clim_12

 e calculamos:

 anomalia =
 precipitação observada
 -
 climatologia 1991–2020
*/


var anomaliaPrecipitacaoMensal =
  ee.ImageCollection.fromImages(

    MESES.map(
      function(mes) {

        mes =
          ee.Number(
            mes
          );


        var mesString =
          mes.format(
            "%02d"
          );


        var nomeBandaClim =
          ee.String(
            "prec_clim_"
          )
          .cat(
            mesString
          );


        // ----------------------------------------------------
        // Precipitação do mês analisado
        // ----------------------------------------------------

        var precipitacaoMes =
          ee.Image(

            precipitacaoMensal

              .filter(
                ee.Filter.eq(
                  "mes_numero",
                  mes
                )
              )

              .first()

          );


        // ----------------------------------------------------
        // Climatologia 1991–2020 do mesmo mês
        // ----------------------------------------------------

        var climatologiaMes =
          CLIMATOLOGIA

            .select(
              nomeBandaClim
            )

            .rename(
              "climatologia_precipitacao_mm"
            );


        // ----------------------------------------------------
        // Anomalia
        // ----------------------------------------------------

        var anomalia =
          precipitacaoMes

            .subtract(
              climatologiaMes
            )

            .rename(
              "anomalia_precipitacao_mm"
            )

            .setDefaultProjection(
              projecaoGPM
            )

            .set({

              "ano":
                ANO,

              "mes_numero":
                mes,

              "mes":
                ee.Date.fromYMD(
                  ANO,
                  mes,
                  1
                ).format(
                  "MM"
                ),

              "baseline":
                "1991-2020",

              "fonte":
                FONTE_ANO,

              "system:time_start":
                ee.Date.fromYMD(
                  ANO,
                  mes,
                  1
                ).millis()

            });


        return anomalia;

      }
    )

  )

  .sort(
    "mes_numero"
  );


print(
  "Anomalia mensal:",
  anomaliaPrecipitacaoMensal
);


// ============================================================
// 20) DIAS SEM CHUVA — DIÁRIO
// ============================================================

var diasSemChuvaDiarios =
  precipitacaoDiariaAno.map(
    function(img) {


      img =
        ee.Image(
          img
        );


      var valido =
        img

          .select(
            "dia_valido"
          )

          .eq(
            1
          );


      return img

        .select(
          "precipitacao_diaria_mm"
        )

        .lte(
          LIMIAR_DIA_SEM_CHUVA
        )

        .rename(
          "dias_sem_chuva"
        )

        .updateMask(
          valido
        )

        .toByte()

        .copyProperties(
          img,
          [
            "system:time_start",
            "data"
          ]
        );

    }
  );


// ============================================================
// 21) DIAS SEM CHUVA — MENSAL
// ============================================================

var diasSemChuvaMensal =
  ee.ImageCollection.fromImages(

    MESES.map(
      function(mes) {

        mes =
          ee.Number(
            mes
          );


        var inicioMes =
          ee.Date.fromYMD(
            ANO,
            mes,
            1
          );


        var fimMes =
          inicioMes.advance(
            1,
            "month"
          );


        return diasSemChuvaDiarios

          .filterDate(
            inicioMes,
            fimMes
          )

          .sum()

          .rename(
            "dias_sem_chuva"
          )

          .setDefaultProjection(
            projecaoGPM
          )

          .set({

            "ano":
              ANO,

            "mes_numero":
              mes,

            "system:time_start":
              inicioMes.millis()

          });

      }
    )

  )

  .sort(
    "mes_numero"
  );


// ============================================================
// 22) JANELAS DE 3 DIAS — CHUVA PERSISTENTE
// ============================================================

var inicioJanelas =
  inicioAno.advance(
    -2,
    "day"
  );


var numeroJanelas =
  fimAno.difference(
    inicioJanelas,
    "day"
  );


var listaJanelas =
  ee.List.sequence(
    0,
    numeroJanelas.subtract(
      1
    )
  );


var janelasPersistentes =
  ee.ImageCollection.fromImages(

    listaJanelas.map(
      function(indice) {


        indice =
          ee.Number(
            indice
          );


        var inicioJanela =
          inicioJanelas.advance(
            indice,
            "day"
          );


        var fimJanela =
          inicioJanela.advance(
            JANELA_CHUVA_PERSISTENTE_DIAS,
            "day"
          );


        var dados =
          precipitacaoDiariaEstendida

            .filterDate(
              inicioJanela,
              fimJanela
            );


        // ----------------------------------------------------
        // Acumulado em 3 dias
        // ----------------------------------------------------

        var p3dias =
          dados

            .select(
              "precipitacao_diaria_mm"
            )

            .sum()

            .rename(
              "precipitacao_3dias_mm"
            );


        // ----------------------------------------------------
        // Quantidade de dias válidos
        // ----------------------------------------------------

        var nValidos =
          dados

            .select(
              "dia_valido"
            )

            .sum();


        // ----------------------------------------------------
        // A janela somente é válida se os 3 dias forem válidos
        // ----------------------------------------------------

        var janelaValida =
          nValidos

            .eq(
              JANELA_CHUVA_PERSISTENTE_DIAS
            )

            .rename(
              "janela_valida"
            )

            .toByte();


        // ----------------------------------------------------
        // Evento persistente
        // ----------------------------------------------------

        var evento =
          p3dias

            .gte(
              LIMIAR_CHUVA_PERSISTENTE_MM
            )

            .and(
              janelaValida.eq(
                1
              )
            )

            .rename(
              "evento_janela"
            )

            .toByte();


        return evento

          .addBands(
            janelaValida
          )

          .addBands(
            p3dias
          )

          .setDefaultProjection(
            projecaoGPM
          )

          .set({

            "system:time_start":
              inicioJanela.millis(),

            "inicio_janela":
              inicioJanela.format(
                "YYYY-MM-dd"
              )

          });

      }
    )

  )

  .sort(
    "system:time_start"
  );


// ============================================================
// 23) EVENT DAYS — CHUVA PERSISTENTE
// ============================================================

/*
 Para um dia d existem três janelas contendo-o:

 [d-2,d-1,d]
 [d-1,d,d+1]
 [d,d+1,d+2]

 Se qualquer uma delas possui acumulado >= 60 mm,
 o dia pertence a um evento persistente.
*/


var numeroDiasAno =
  fimAno.difference(
    inicioAno,
    "day"
  );


var listaDiasAno =
  ee.List.sequence(
    0,
    numeroDiasAno.subtract(
      1
    )
  );


var diasPersistentesDiarios =
  ee.ImageCollection.fromImages(

    listaDiasAno.map(
      function(indice) {


        indice =
          ee.Number(
            indice
          );


        var dataDia =
          inicioAno.advance(
            indice,
            "day"
          );


        var inicioBusca =
          dataDia.advance(
            -2,
            "day"
          );


        var fimBusca =
          dataDia.advance(
            1,
            "day"
          );


        var janelasDia =
          janelasPersistentes

            .filterDate(
              inicioBusca,
              fimBusca
            );


        // ----------------------------------------------------
        // Alguma das janelas é persistente?
        // ----------------------------------------------------

        var algumEvento =
          janelasDia

            .select(
              "evento_janela"
            )

            .max()

            .rename(
              "dias_chuva_persistente"
            );


        // ----------------------------------------------------
        // Quantas das três janelas são válidas?
        // ----------------------------------------------------

        var nJanelasValidas =
          janelasDia

            .select(
              "janela_valida"
            )

            .sum();


        /*
         Classificação válida quando:

         1) existe pelo menos uma janela persistente;

         OU

         2) as três possíveis janelas foram
            completamente avaliadas.
        */


        var classificacaoValida =
          algumEvento

            .eq(
              1
            )

            .or(

              nJanelasValidas.eq(
                3
              )

            );


        return algumEvento

          .updateMask(
            classificacaoValida
          )

          .toByte()

          .setDefaultProjection(
            projecaoGPM
          )

          .set({

            "data":
              dataDia.format(
                "YYYY-MM-dd"
              ),

            "system:time_start":
              dataDia.millis()

          });

      }
    )

  )

  .sort(
    "system:time_start"
  );


// ============================================================
// 24) CHUVA PERSISTENTE — MENSAL
// ============================================================

var diasChuvaPersistenteMensal =
  ee.ImageCollection.fromImages(

    MESES.map(
      function(mes) {


        mes =
          ee.Number(
            mes
          );


        var inicioMes =
          ee.Date.fromYMD(
            ANO,
            mes,
            1
          );


        var fimMes =
          inicioMes.advance(
            1,
            "month"
          );


        return diasPersistentesDiarios

          .filterDate(
            inicioMes,
            fimMes
          )

          .sum()

          .rename(
            "dias_chuva_persistente"
          )

          .setDefaultProjection(
            projecaoGPM
          )

          .set({

            "ano":
              ANO,

            "mes_numero":
              mes,

            "system:time_start":
              inicioMes.millis()

          });

      }
    )

  )

  .sort(
    "mes_numero"
  );


// ============================================================
// 25) PRODUTOS ANUAIS
// ============================================================


// ------------------------------------------------------------
// Precipitação anual
// ------------------------------------------------------------

var precipitacaoAnual =
  precipitacaoMensal

    .sum()

    .rename(
      "precipitacao_anual_mm"
    )

    .setDefaultProjection(
      projecaoGPM
    );


// ------------------------------------------------------------
// Anomalia anual
//
// Soma das 12 anomalias mensais.
//
// Equivale a:
//
// P anual - climatologia anual 1991–2020
// ------------------------------------------------------------

var anomaliaPrecipitacaoAnual =
  anomaliaPrecipitacaoMensal

    .sum()

    .rename(
      "anomalia_precipitacao_anual_mm"
    )

    .setDefaultProjection(
      projecaoGPM
    );


// ------------------------------------------------------------
// Dias sem chuva anual
// ------------------------------------------------------------

var diasSemChuvaAnual =
  diasSemChuvaMensal

    .sum()

    .rename(
      "dias_sem_chuva_anual"
    )

    .setDefaultProjection(
      projecaoGPM
    );


// ------------------------------------------------------------
// Chuva persistente anual
// ------------------------------------------------------------

var diasChuvaPersistenteAnual =
  diasChuvaPersistenteMensal

    .sum()

    .rename(
      "dias_chuva_persistente_anual"
    )

    .setDefaultProjection(
      projecaoGPM
    );


// ============================================================
// 26) FUNÇÃO — PRODUTO MENSAL FINAL
// ============================================================

/*
 Esta função constrói EXATAMENTE a imagem que será:

 - mostrada no mapa;
 - exportada para GeoTIFF.
*/


function criarProdutoMensal(mes) {


  var precip =
    ee.Image(

      precipitacaoMensal

        .filter(
          ee.Filter.eq(
            "mes_numero",
            mes
          )
        )

        .first()

    );


  var anom =
    ee.Image(

      anomaliaPrecipitacaoMensal

        .filter(
          ee.Filter.eq(
            "mes_numero",
            mes
          )
        )

        .first()

    );


  var seco =
    ee.Image(

      diasSemChuvaMensal

        .filter(
          ee.Filter.eq(
            "mes_numero",
            mes
          )
        )

        .first()

    );


  var persistente =
    ee.Image(

      diasChuvaPersistenteMensal

        .filter(
          ee.Filter.eq(
            "mes_numero",
            mes
          )
        )

        .first()

    );


  return precip

    .addBands(
      anom
    )

    .addBands(
      seco
    )

    .addBands(
      persistente
    )

    .clipToCollection(
      brasil
    )

    .toFloat()

    .set({

      "ano":
        ANO,

      "mes":
        mes,

      "fonte":
        FONTE_ANO,

      "baseline_anomalia":
        "1991-2020",

      "climatologia":
        ASSET_CLIM,

      "grade":
        "GPM IMERG V07 native grid"

    });

}


// ============================================================
// 27) PRODUTO ANUAL FINAL
// ============================================================

var produtoAnual =
  precipitacaoAnual

    .addBands(
      anomaliaPrecipitacaoAnual
    )

    .addBands(
      diasSemChuvaAnual
    )

    .addBands(
      diasChuvaPersistenteAnual
    )

    .clipToCollection(
      brasil
    )

    .toFloat()

    .set({

      "ano":
        ANO,

      "fonte":
        FONTE_ANO,

      "baseline_anomalia":
        "1991-2020",

      "climatologia":
        ASSET_CLIM,

      "grade":
        "GPM IMERG V07 native grid"

    });


// ============================================================
// 28) PRODUTO MENSAL PARA VISUALIZAÇÃO
// ============================================================

var produtoMensalVisualizacao =
  criarProdutoMensal(
    MES_VISUALIZACAO
  );


var mesStringVisualizacao =
  MES_VISUALIZACAO < 10
    ? "0" + MES_VISUALIZACAO
    : "" + MES_VISUALIZACAO;


// ============================================================
// 29) PALETAS
// ============================================================


// ------------------------------------------------------------
// Precipitação mensal
// ------------------------------------------------------------

var visPrecipitacaoMensal = {

  min:
    0,

  max:
    500,

  palette: [
    "ffffff",
    "d9f0ff",
    "a6d8ff",
    "66b2ff",
    "2389da",
    "0066cc",
    "003d99"
  ]

};


// ------------------------------------------------------------
// Anomalia mensal
// ------------------------------------------------------------

var visAnomaliaMensal = {

  min:
    -200,

  max:
    200,

  palette: [
    "7f0000",
    "d7301f",
    "fc8d59",
    "fee8c8",
    "ffffff",
    "deebf7",
    "9ecae1",
    "3182bd",
    "08519c"
  ]

};


// ------------------------------------------------------------
// Dias sem chuva
// ------------------------------------------------------------

var visDiasSemChuva = {

  min:
    0,

  max:
    31,

  palette: [
    "08306b",
    "4292c6",
    "f7fbff",
    "fee391",
    "fec44f",
    "d95f0e",
    "7f0000"
  ]

};


// ------------------------------------------------------------
// Chuva persistente
// ------------------------------------------------------------

var visChuvaPersistente = {

  min:
    0,

  max:
    20,

  palette: [
    "ffffff",
    "deebf7",
    "9ecae1",
    "4292c6",
    "2171b5",
    "08519c",
    "08306b"
  ]

};


// ============================================================
// 30) VISUALIZAÇÃO — MENSAL
// ============================================================

Map.centerObject(
  brasil,
  4
);


Map.addLayer(

  produtoMensalVisualizacao

    .select(
      "precipitacao_mm"
    ),

  visPrecipitacaoMensal,

  "EXPORTADO — precipitação " +
    ANO +
    "-" +
    mesStringVisualizacao,

  true

);


Map.addLayer(

  produtoMensalVisualizacao

    .select(
      "anomalia_precipitacao_mm"
    ),

  visAnomaliaMensal,

  "EXPORTADO — anomalia " +
    ANO +
    "-" +
    mesStringVisualizacao,

  false

);


Map.addLayer(

  produtoMensalVisualizacao

    .select(
      "dias_sem_chuva"
    ),

  visDiasSemChuva,

  "EXPORTADO — dias sem chuva " +
    ANO +
    "-" +
    mesStringVisualizacao,

  false

);


Map.addLayer(

  produtoMensalVisualizacao

    .select(
      "dias_chuva_persistente"
    ),

  visChuvaPersistente,

  "EXPORTADO — chuva persistente " +
    ANO +
    "-" +
    mesStringVisualizacao,

  false

);


// ============================================================
// 31) VISUALIZAÇÃO — ANUAL
// ============================================================

Map.addLayer(

  produtoAnual

    .select(
      "precipitacao_anual_mm"
    ),

  {

    min:
      0,

    max:
      3500,

    palette:
      visPrecipitacaoMensal.palette

  },

  "EXPORTADO — precipitação anual " +
    ANO,

  false

);


Map.addLayer(

  produtoAnual

    .select(
      "anomalia_precipitacao_anual_mm"
    ),

  {

    min:
      -1000,

    max:
      1000,

    palette:
      visAnomaliaMensal.palette

  },

  "EXPORTADO — anomalia anual " +
    ANO,

  false

);


// ============================================================
// 32) CONTORNO DO BRASIL
// ============================================================

Map.addLayer(

  brasil.style({

    color:
      "000000",

    fillColor:
      "00000000",

    width:
      1

  }),

  {},

  "Limite do Brasil",

  true

);


// ============================================================
// 33) EXTENSÃO DO GEOTIFF
// ============================================================

var bordaExportacao =
  ee.Image()
    .byte()
    .paint(
      REGIAO_EXPORTACAO,
      1,
      2
    );


Map.addLayer(

  bordaExportacao,

  {
    min:
      0,

    max:
      1,

    palette: [
      "ff0000"
    ]
  },

  "Extensão do GeoTIFF",

  false

);


// ============================================================
// 34) EXPORTAÇÃO DOS 12 PRODUTOS MENSAIS
// ============================================================

for (
  var mesExport = 1;
  mesExport <= 12;
  mesExport++
) {


  var mesExportString =
    mesExport < 10
      ? "0" + mesExport
      : "" + mesExport;


  var produtoMensal =
    criarProdutoMensal(
      mesExport
    );


  Export.image.toDrive({

    image:
      produtoMensal,

    description:
      PREFIXO_ARQUIVO +
      "_" +
      ANO +
      "_" +
      mesExportString,

    fileNamePrefix:
      PREFIXO_ARQUIVO +
      "_" +
      ANO +
      "_" +
      mesExportString,

    folder:
      PASTA_DRIVE,

    region:
      REGIAO_EXPORTACAO,

    crs:
      CRS_GPM,

    crsTransform:
      TRANSFORM_GPM,

    maxPixels:
      1e13,

    fileFormat:
      "GeoTIFF"

  });

}


// ============================================================
// 35) EXPORTAÇÃO ANUAL
// ============================================================

Export.image.toDrive({

  image:
    produtoAnual,

  description:
    PREFIXO_ARQUIVO +
    "_" +
    ANO +
    "_ANUAL",

  fileNamePrefix:
    PREFIXO_ARQUIVO +
    "_" +
    ANO +
    "_ANUAL",

  folder:
    PASTA_DRIVE,

  region:
    REGIAO_EXPORTACAO,

  crs:
    CRS_GPM,

  crsTransform:
    TRANSFORM_GPM,

  maxPixels:
    1e13,

  fileFormat:
    "GeoTIFF"

});


// ============================================================
// 36) RESUMO FINAL
// ============================================================

print(
  "=========================================="
);

print(
  "PRODUTO HÍBRIDO DE PRECIPITAÇÃO"
);

print(
  "=========================================="
);

print(
  "Ano:",
  ANO
);

print(
  "Fonte principal:",
  FONTE_ANO
);

print(
  "Grade:",
  "GPM IMERG V07 native grid"
);

print(
  "Climatologia:",
  ASSET_CLIM
);

print(
  "Normal:",
  "1991–2020"
);

print(
  "------------------------------------------"
);

print(
  "Bandas mensais:"
);

print(
  "1 - precipitacao_mm"
);

print(
  "2 - anomalia_precipitacao_mm"
);

print(
  "3 - dias_sem_chuva"
);

print(
  "4 - dias_chuva_persistente"
);

print(
  "------------------------------------------"
);

print(
  "Bandas anuais:"
);

print(
  "1 - precipitacao_anual_mm"
);

print(
  "2 - anomalia_precipitacao_anual_mm"
);

print(
  "3 - dias_sem_chuva_anual"
);

print(
  "4 - dias_chuva_persistente_anual"
);

print(
  "------------------------------------------"
);

print(
  "Chuva persistente:",
  "janela móvel de 3 dias, acumulado >= 60 mm"
);

print(
  "Total de tarefas:",
  13
);

print(
  "=========================================="
);


