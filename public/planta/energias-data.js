/* Imagem interativa · Energias na área
   Para usar uma foto real da ALUMAR: salve a foto em public/planta/ (ex.: area-digestores.jpg),
   troque "imagem" abaixo e abra energias.html?editar=1 para clicar na foto e ler a posição (x, y em %) de cada ponto. */
const AREA_INTERATIVA = {
  titulo: 'Casa de bombas 2 · Refinaria',
  imagem: '/planta/area-bp201.jpg',
  legenda: 'Cena do simulador usada até a foto real da ALUMAR ser liberada.',
  pontos: [
    {
      x: 9.8, y: 41.7, nome: 'CCM-2A · gavetas dos motores',
      energia: { op: ['Elétrica', 'Gravitacional', 'Química'], c: 0 },
      perigo: { op: ['Arco elétrico ao inserir ou extrair a gaveta', 'Queda de material', 'Respingo de licor'], c: 0 },
      controle: { op: ['Desligar e bloquear a gaveta certa, conferindo o TAG', 'Desligar na botoeira local', 'Trabalhar com atenção redobrada'], c: 0 },
      nota: 'Depois da reforma, as gavetas mudaram de lugar: o TAG manda, não a posição.',
    },
    {
      x: 30.5, y: 39.7, nome: 'M-201 · motor de 440 V',
      energia: { op: ['Térmica', 'Elétrica', 'Pressão'], c: 1 },
      perigo: { op: ['Choque nos bornes da caixa de ligação', 'Ruído', 'Corte em chapa'], c: 0 },
      controle: { op: ['Pedir ao operador para não ligar', 'Bloqueio da gaveta, teste de funcionalidade e medição de ausência de tensão', 'Luva de vaqueta'], c: 1 },
      nota: 'O teste de funcionalidade prova que o bloqueio segura; a medição com detector aferido prova que os bornes estão sem tensão.',
    },
    {
      x: 38.6, y: 52.8, nome: 'Acoplamento motor–bomba',
      energia: { op: ['Mecânica (rotação)', 'Elétrica', 'Radiação'], c: 0 },
      perigo: { op: ['Prensamento e arrastamento das mãos', 'Choque elétrico', 'Queimadura química'], c: 0 },
      controle: { op: ['Proteção fixa e bloqueio antes de retirá-la', 'Trabalhar com o motor girando devagar', 'Usar luva para segurar o eixo'], c: 0 },
      nota: 'Proteção removida só com o equipamento bloqueado e testado.',
    },
    {
      x: 47.3, y: 27.1, nome: 'PI-202 · linha de recalque',
      energia: { op: ['Pressão (fluido)', 'Gravitacional', 'Elétrica'], c: 0 },
      perigo: { op: ['Projeção de licor ao soltar flange ou dreno', 'Choque elétrico', 'Queda de altura'], c: 0 },
      controle: { op: ['Confiar que a válvula fechada não passa', 'Fechar e bloquear sucção e recalque, drenar e confirmar 0 bar', 'Soltar o flange devagar'], c: 1 },
      nota: 'Válvula fechada pode passar: só o manômetro em 0 bar confirma.',
    },
    {
      x: 78.5, y: 56.5, nome: 'Linha de sucção · licor a 105 °C',
      energia: { op: ['Química e térmica', 'Mecânica', 'Elétrica'], c: 0 },
      perigo: { op: ['Queimadura química e térmica', 'Prensamento', 'Arco elétrico'], c: 0 },
      controle: { op: ['EPI para produto químico quente, drenagem e bloqueio de válvulas', 'Óculos comuns', 'Esperar o fim do turno'], c: 0 },
      nota: 'O primeiro jato do dreno é o mais quente: face shield, luvas e avental antes de abrir.',
    },
  ],
};
