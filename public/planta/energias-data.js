/* Imagem interativa · Energias na área
   Para usar uma foto real da ALUMAR: salve a foto em public/planta/ (ex.: area-digestores.jpg),
   troque "imagem" abaixo e abra energias.html?editar=1 para clicar na foto e ler a posição (x, y em %) de cada ponto. */
const AREA_INTERATIVA = {
  titulo: 'Sistema de bombeamento · Refinaria',
  imagem: '/planta/area-bombeamento.jpg',
  legenda: 'Casa de bombas: motores elétricos, bombas centrífugas e linhas de licor quente.',
  pontos: [
    {
      x: 50.0, y: 74.0, nome: 'Caixa de ligação e cabos do motor · 440 V',
      energia: { op: ['Elétrica', 'Gravitacional', 'Química'], c: 0 },
      perigo: { op: ['Choque nos bornes ao abrir a caixa de ligação', 'Queda de material', 'Respingo de licor'], c: 0 },
      controle: { op: ['Pedir ao operador para não ligar', 'Bloqueio no CCM conferindo o TAG, teste de energia zero e medição de ausência de tensão', 'Luva de vaqueta'], c: 1 },
      nota: 'O teste de energia zero prova que o bloqueio segura; a medição com detector aferido prova que os bornes estão sem tensão.',
    },
    {
      x: 41.5, y: 67.5, nome: 'Acoplamento motor–bomba',
      energia: { op: ['Mecânica (rotação)', 'Elétrica', 'Radiação'], c: 0 },
      perigo: { op: ['Prensamento e arrastamento das mãos', 'Choque elétrico', 'Queimadura química'], c: 0 },
      controle: { op: ['Proteção fixa e bloqueio antes de retirá-la', 'Trabalhar com o motor girando devagar', 'Usar luva para segurar o eixo'], c: 0 },
      nota: 'Proteção removida só com o equipamento bloqueado e testado.',
    },
    {
      x: 32.0, y: 28.0, nome: 'Manômetro da linha de recalque',
      energia: { op: ['Pressão (fluido)', 'Gravitacional', 'Elétrica'], c: 0 },
      perigo: { op: ['Projeção de licor ao soltar flange ou dreno', 'Choque elétrico', 'Queda de altura'], c: 0 },
      controle: { op: ['Confiar que a válvula fechada não passa', 'Fechar e bloquear sucção e recalque, drenar e confirmar 0 bar', 'Soltar o flange devagar'], c: 1 },
      nota: 'Válvula fechada pode passar: só o manômetro em 0 bar confirma.',
    },
    {
      x: 44.5, y: 37.5, nome: 'Válvula de bloqueio (volante)',
      energia: { op: ['Pressão (fluido)', 'Elétrica', 'Radiação'], c: 0 },
      perigo: { op: ['Válvula reaberta por outra pessoa durante o serviço', 'Choque elétrico', 'Ruído'], c: 0 },
      controle: { op: ['Fechar e deixar um aviso verbal', 'Fechar, travar com dispositivo e cadeado e etiquetar', 'Amarrar o volante com arame'], c: 1 },
      nota: 'Válvula só conta como isolamento se estiver travada, com cadeado e etiqueta de quem está trabalhando.',
    },
    {
      x: 62.0, y: 14.0, nome: 'Linha isolada · licor a 105 °C',
      energia: { op: ['Química e térmica', 'Mecânica', 'Elétrica'], c: 0 },
      perigo: { op: ['Queimadura química e térmica', 'Prensamento', 'Arco elétrico'], c: 0 },
      controle: { op: ['EPI para produto químico quente, drenagem e bloqueio de válvulas', 'Óculos comuns', 'Esperar o fim do turno'], c: 0 },
      nota: 'O primeiro jato do dreno é o mais quente: face shield, luvas e avental antes de abrir.',
    },
  ],
};
