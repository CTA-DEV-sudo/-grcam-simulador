/* Imagem interativa · Energias na área
   Para usar uma foto real da ALUMAR: salve a foto em public/planta/ (ex.: area-digestores.jpg),
   troque "imagem" abaixo e abra energias.html?editar=1 para clicar na foto e ler a posição (x, y em %) de cada ponto. */
const AREA_INTERATIVA = {
  titulo: 'Sistema de bombeamento · bomba P-101 A',
  imagem: '/planta/area-bombeamento.jpg',
  legenda: 'Bomba centrífuga de água de processo com painel local, motor elétrico e válvulas de bloqueio.',
  pontos: [
    {
      x: 8.5, y: 52.0, nome: 'Painel local de comando da bomba',
      energia: { op: ['Elétrica', 'Gravitacional', 'Química'], c: 0 },
      perigo: { op: ['Choque e arco elétrico ao abrir o painel energizado', 'Queda de material', 'Respingo de produto'], c: 0 },
      controle: { op: ['Desligar na botoeira local e começar', 'Bloquear a fonte no CCM conferindo o TAG e fazer o teste de energia zero', 'Trabalhar com atenção redobrada'], c: 1 },
      nota: 'A botoeira local só comanda: desligar nela não isola o motor. O isolamento é no CCM, com cadeado e etiqueta.',
    },
    {
      x: 27.5, y: 50.5, nome: 'Motor elétrico · caixa de ligação',
      energia: { op: ['Térmica', 'Elétrica', 'Pressão'], c: 1 },
      perigo: { op: ['Choque nos bornes da caixa de ligação', 'Ruído', 'Corte em chapa'], c: 0 },
      controle: { op: ['Pedir ao operador para não ligar', 'Bloqueio no CCM, teste de energia zero e medição de ausência de tensão', 'Luva de vaqueta'], c: 1 },
      nota: 'O teste de energia zero prova que o bloqueio segura; a medição com detector aferido prova que os bornes estão sem tensão.',
    },
    {
      x: 36.5, y: 61.0, nome: 'Acoplamento motor–bomba (proteção amarela)',
      energia: { op: ['Mecânica (rotação)', 'Elétrica', 'Radiação'], c: 0 },
      perigo: { op: ['Prensamento e arrastamento das mãos', 'Choque elétrico', 'Queimadura química'], c: 0 },
      controle: { op: ['Proteção fixa e bloqueio antes de retirá-la', 'Trabalhar com o motor girando devagar', 'Usar luva para segurar o eixo'], c: 0 },
      nota: 'Proteção removida só com o equipamento bloqueado e testado.',
    },
    {
      x: 52.0, y: 34.5, nome: 'Manômetro da descarga',
      energia: { op: ['Pressão (fluido)', 'Gravitacional', 'Elétrica'], c: 0 },
      perigo: { op: ['Projeção de água ao soltar flange ou dreno', 'Choque elétrico', 'Queda de altura'], c: 0 },
      controle: { op: ['Confiar que a válvula fechada não passa', 'Fechar e bloquear sucção e recalque, drenar e confirmar 0 bar', 'Soltar o flange devagar'], c: 1 },
      nota: 'Válvula fechada pode passar: só o manômetro em 0 bar confirma.',
    },
    {
      x: 75.7, y: 39.0, nome: 'Válvula de bloqueio da linha de água de processo',
      energia: { op: ['Pressão (fluido)', 'Elétrica', 'Radiação'], c: 0 },
      perigo: { op: ['Válvula reaberta por outra pessoa durante o serviço', 'Choque elétrico', 'Ruído'], c: 0 },
      controle: { op: ['Fechar e deixar um aviso verbal', 'Fechar, travar com dispositivo e cadeado e etiquetar', 'Amarrar o volante com arame'], c: 1 },
      nota: 'Válvula só conta como isolamento se estiver travada, com cadeado e etiqueta de quem está trabalhando.',
    },
  ],
};
