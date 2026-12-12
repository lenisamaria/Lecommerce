// src/seed-catalogo.js
// Catálogo de exemplo da LeBeauty.
//
// AVISO: projeto acadêmico, sem fins comerciais. Os nomes de marcas e produtos de terceiros
// (NARS, L'Occitane, Truss, Wella Professionals) aparecem apenas para identificar os produtos
// e pertencem aos seus respectivos titulares. PREÇOS, ESTOQUES e DESCRIÇÕES são fictícios.
// As imagens são ilustrações genéricas, sem logotipos nem fotos oficiais.
// "LeBeauty" é a marca própria fictícia da loja.
//
// Cada variação tem: cor (ou tom/tipo), fragrancia, cor_hex (cor da bolinha na tela) e estoque.

const categorias = ["Maquiagem", "Skincare", "Cabelo", "Perfumaria", "Corpo e Banho"];

const produtos = [
  {
    "categoria": "Maquiagem",
    "marca": "NARS",
    "nome": "Radiant Creamy Concealer",
    "tamanho": "6 ml",
    "preco": 199.0,
    "descricao": "Corretivo multiuso de textura cremosa e acabamento luminoso. Ilumina, disfarça olheiras e uniformiza a pele com cobertura média.",
    "imagem": "/img/produtos/nars-radiant-creamy-concealer.svg",
    "variacoes": [
      {
        "cor": "Vanilla",
        "fragrancia": null,
        "cor_hex": "#F2D9C4",
        "estoque": 8
      },
      {
        "cor": "Honey",
        "fragrancia": null,
        "cor_hex": "#E3BC95",
        "estoque": 6
      },
      {
        "cor": "Custard",
        "fragrancia": null,
        "cor_hex": "#D9AE82",
        "estoque": 4
      }
    ]
  },
  {
    "categoria": "Maquiagem",
    "marca": "NARS",
    "nome": "Powder Blush",
    "tamanho": "4,8 g",
    "preco": 249.0,
    "descricao": "Blush em pó de pigmentação suave e construível, com toque acetinado. Tons clássicos que valorizam diferentes tipos de pele.",
    "imagem": "/img/produtos/nars-powder-blush.svg",
    "variacoes": [
      {
        "cor": "Orgasm",
        "fragrancia": null,
        "cor_hex": "#E8A090",
        "estoque": 7
      },
      {
        "cor": "Orgasm Rush",
        "fragrancia": null,
        "cor_hex": "#E58F7E",
        "estoque": 3
      }
    ]
  },
  {
    "categoria": "Maquiagem",
    "marca": "NARS",
    "nome": "Light Reflecting Setting Powder",
    "tamanho": "10 g",
    "preco": 255.0,
    "descricao": "Pó finalizador translúcido que fixa a maquiagem, suaviza a aparência dos poros e deixa um acabamento aveludado e luminoso.",
    "imagem": "/img/produtos/nars-light-reflecting-setting-powder.svg",
    "variacoes": [
      {
        "cor": "Crystal",
        "fragrancia": null,
        "cor_hex": "#F3E9DC",
        "estoque": 9
      },
      {
        "cor": "Aurora",
        "fragrancia": null,
        "cor_hex": "#F0D9C8",
        "estoque": 2
      }
    ]
  },
  {
    "categoria": "Maquiagem",
    "marca": "LeBeauty",
    "nome": "Batom Matte Amalfi",
    "tamanho": "3,5 g",
    "preco": 59.9,
    "descricao": "Batom de acabamento matte confortável e longa duração. Cores inspiradas nas cidades da Costa Amalfitana.",
    "imagem": "/img/produtos/lebeauty-batom-matte-amalfi.svg",
    "variacoes": [
      {
        "cor": "Vermelho Amalfi",
        "fragrancia": null,
        "cor_hex": "#B5252B",
        "estoque": 12
      },
      {
        "cor": "Rosé Positano",
        "fragrancia": null,
        "cor_hex": "#D9778A",
        "estoque": 9
      },
      {
        "cor": "Nude Capri",
        "fragrancia": null,
        "cor_hex": "#C99A86",
        "estoque": 6
      },
      {
        "cor": "Coral Ravello",
        "fragrancia": null,
        "cor_hex": "#E2725B",
        "estoque": 0
      }
    ]
  },
  {
    "categoria": "Maquiagem",
    "marca": "LeBeauty",
    "nome": "Máscara de Cílios Volume",
    "tamanho": "8 ml",
    "preco": 69.9,
    "descricao": "Máscara que alonga e dá volume aos cílios sem grumos. Fórmula à prova de borrões para o dia todo.",
    "imagem": "/img/produtos/lebeauty-mascara-de-cilios-volume.svg",
    "variacoes": [
      {
        "cor": "Preto",
        "fragrancia": null,
        "cor_hex": "#1C1C1C",
        "estoque": 20
      },
      {
        "cor": "Marrom",
        "fragrancia": null,
        "cor_hex": "#4A3328",
        "estoque": 8
      }
    ]
  },
  {
    "categoria": "Maquiagem",
    "marca": "LeBeauty",
    "nome": "Gloss Labial Brilho",
    "tamanho": "6 ml",
    "preco": 44.9,
    "descricao": "Gloss de brilho intenso e toque não pegajoso, que hidrata e realça o contorno dos lábios.",
    "imagem": "/img/produtos/lebeauty-gloss-labial-brilho.svg",
    "variacoes": [
      {
        "cor": "Cristal",
        "fragrancia": null,
        "cor_hex": "#F6E7E0",
        "estoque": 15
      },
      {
        "cor": "Pêssego",
        "fragrancia": null,
        "cor_hex": "#F5B7A0",
        "estoque": 10
      },
      {
        "cor": "Cereja",
        "fragrancia": null,
        "cor_hex": "#C94B5C",
        "estoque": 5
      }
    ]
  },
  {
    "categoria": "Skincare",
    "marca": "L'Occitane",
    "nome": "Sérum Divine Immortelle",
    "tamanho": "30 ml",
    "preco": 589.0,
    "descricao": "Sérum facial de uso diário com extrato de flor imortelle, para uma pele com aparência mais firme e luminosa.",
    "imagem": "/img/produtos/l-occitane-serum-divine-immortelle.svg",
    "variacoes": [
      {
        "cor": null,
        "fragrancia": null,
        "cor_hex": null,
        "estoque": 4
      }
    ]
  },
  {
    "categoria": "Skincare",
    "marca": "L'Occitane",
    "nome": "Água Micelar Karité",
    "tamanho": "200 ml",
    "preco": 119.0,
    "descricao": "Limpa, remove a maquiagem e hidrata em um só passo. Textura suave, indicada para o rosto e a região dos olhos.",
    "imagem": "/img/produtos/l-occitane-agua-micelar-karite.svg",
    "variacoes": [
      {
        "cor": null,
        "fragrancia": null,
        "cor_hex": null,
        "estoque": 12
      }
    ]
  },
  {
    "categoria": "Skincare",
    "marca": "L'Occitane",
    "nome": "Creme Leve Conforto Karité",
    "tamanho": "50 ml",
    "preco": 189.0,
    "descricao": "Hidratante facial de textura leve com manteiga de karité, para um conforto duradouro sem sensação pesada.",
    "imagem": "/img/produtos/l-occitane-creme-leve-conforto-karite.svg",
    "variacoes": [
      {
        "cor": null,
        "fragrancia": null,
        "cor_hex": null,
        "estoque": 6
      }
    ]
  },
  {
    "categoria": "Skincare",
    "marca": "L'Occitane",
    "nome": "Bálsamo Labial Ultra Rico Karité",
    "tamanho": "12 ml",
    "preco": 79.0,
    "descricao": "Bálsamo nutritivo para lábios ressecados, com karité. Pode ser usado ao longo do dia.",
    "imagem": "/img/produtos/l-occitane-balsamo-labial-ultra-rico-karite.svg",
    "variacoes": [
      {
        "cor": null,
        "fragrancia": null,
        "cor_hex": null,
        "estoque": 15
      }
    ]
  },
  {
    "categoria": "Skincare",
    "marca": "LeBeauty",
    "nome": "Protetor Solar Facial FPS 50",
    "tamanho": "50 g",
    "preco": 79.9,
    "descricao": "Protetor solar facial de toque seco, com alta proteção UVA/UVB. Escolha entre a versão incolor e a com cor.",
    "imagem": "/img/produtos/lebeauty-protetor-solar-facial-fps-50.svg",
    "variacoes": [
      {
        "cor": "Incolor",
        "fragrancia": null,
        "cor_hex": "#F4EFE6",
        "estoque": 18
      },
      {
        "cor": "Cor Média",
        "fragrancia": null,
        "cor_hex": "#E3BC95",
        "estoque": 7
      }
    ]
  },
  {
    "categoria": "Skincare",
    "marca": "LeBeauty",
    "nome": "Hidratante Facial Ácido Hialurônico",
    "tamanho": "50 g",
    "preco": 89.9,
    "descricao": "Gel-creme de rápida absorção que hidrata em profundidade e deixa a pele macia e com aspecto saudável.",
    "imagem": "/img/produtos/lebeauty-hidratante-facial-acido-hialuronico.svg",
    "variacoes": [
      {
        "cor": null,
        "fragrancia": null,
        "cor_hex": null,
        "estoque": 14
      }
    ]
  },
  {
    "categoria": "Cabelo",
    "marca": "Truss",
    "nome": "Ultra Hydration Shampoo",
    "tamanho": "300 ml",
    "preco": 87.74,
    "descricao": "Shampoo para cabelos ressecados e danificados, que limpa e devolve a hidratação aos fios.",
    "imagem": "/img/produtos/truss-ultra-hydration-shampoo.svg",
    "variacoes": [
      {
        "cor": null,
        "fragrancia": null,
        "cor_hex": null,
        "estoque": 20
      }
    ]
  },
  {
    "categoria": "Cabelo",
    "marca": "Truss",
    "nome": "Ultra Hydration Condicionador",
    "tamanho": "300 ml",
    "preco": 98.9,
    "descricao": "Condicionador que desembaraça, hidrata e aumenta a maciez dos cabelos ressecados.",
    "imagem": "/img/produtos/truss-ultra-hydration-condicionador.svg",
    "variacoes": [
      {
        "cor": null,
        "fragrancia": null,
        "cor_hex": null,
        "estoque": 14
      }
    ]
  },
  {
    "categoria": "Cabelo",
    "marca": "Truss",
    "nome": "Miracle Shampoo",
    "tamanho": "300 ml",
    "preco": 107.99,
    "descricao": "Shampoo da linha Miracle para limpeza suave e fios mais macios e com brilho.",
    "imagem": "/img/produtos/truss-miracle-shampoo.svg",
    "variacoes": [
      {
        "cor": null,
        "fragrancia": null,
        "cor_hex": null,
        "estoque": 9
      }
    ]
  },
  {
    "categoria": "Cabelo",
    "marca": "Truss",
    "nome": "Nutri Infusion Máscara",
    "tamanho": "180 g",
    "preco": 152.99,
    "descricao": "Máscara de tratamento para nutrição intensa e reposição de maciez, indicada para uso semanal.",
    "imagem": "/img/produtos/truss-nutri-infusion-mascara.svg",
    "variacoes": [
      {
        "cor": null,
        "fragrancia": null,
        "cor_hex": null,
        "estoque": 6
      }
    ]
  },
  {
    "categoria": "Cabelo",
    "marca": "Truss",
    "nome": "Blond Revolution Condicionador",
    "tamanho": "300 ml",
    "preco": 119.0,
    "descricao": "Condicionador para cabelos loiros e descoloridos, que ajuda a manter o tom e a maciez.",
    "imagem": "/img/produtos/truss-blond-revolution-condicionador.svg",
    "variacoes": [
      {
        "cor": null,
        "fragrancia": null,
        "cor_hex": null,
        "estoque": 0
      }
    ]
  },
  {
    "categoria": "Cabelo",
    "marca": "Wella Professionals",
    "nome": "Invigo Nutri-Enrich Shampoo",
    "tamanho": "250 ml",
    "preco": 119.0,
    "descricao": "Shampoo nutritivo para cabelos secos e sensibilizados, com ação de limpeza e hidratação imediata.",
    "imagem": "/img/produtos/wella-professionals-invigo-nutri-enrich-shampoo.svg",
    "variacoes": [
      {
        "cor": null,
        "fragrancia": null,
        "cor_hex": null,
        "estoque": 11
      }
    ]
  },
  {
    "categoria": "Cabelo",
    "marca": "Wella Professionals",
    "nome": "Invigo Color Brilliance Shampoo",
    "tamanho": "250 ml",
    "preco": 119.0,
    "descricao": "Shampoo que protege a cor de cabelos tingidos e realça o brilho. Disponível para fios finos e grossos.",
    "imagem": "/img/produtos/wella-professionals-invigo-color-brilliance-shampoo.svg",
    "variacoes": [
      {
        "cor": "Cabelos finos",
        "fragrancia": null,
        "cor_hex": null,
        "estoque": 8
      },
      {
        "cor": "Cabelos grossos",
        "fragrancia": null,
        "cor_hex": null,
        "estoque": 6
      }
    ]
  },
  {
    "categoria": "Cabelo",
    "marca": "Wella Professionals",
    "nome": "Oil Reflections Luminous Reveal Shampoo",
    "tamanho": "250 ml",
    "preco": 129.0,
    "descricao": "Shampoo com botânicos que limpa suavemente e deixa os fios macios e luminosos.",
    "imagem": "/img/produtos/wella-professionals-oil-reflections-luminous-reveal-shampoo.svg",
    "variacoes": [
      {
        "cor": null,
        "fragrancia": null,
        "cor_hex": null,
        "estoque": 8
      }
    ]
  },
  {
    "categoria": "Cabelo",
    "marca": "Wella Professionals",
    "nome": "Oil Reflections Reflective Oil",
    "tamanho": "30 ml",
    "preco": 139.0,
    "descricao": "Óleo capilar leve para finalizar, que disciplina o frizz e dá brilho sem pesar.",
    "imagem": "/img/produtos/wella-professionals-oil-reflections-reflective-oil.svg",
    "variacoes": [
      {
        "cor": null,
        "fragrancia": null,
        "cor_hex": null,
        "estoque": 5
      }
    ]
  },
  {
    "categoria": "Perfumaria",
    "marca": "L'Occitane",
    "nome": "Eau de Toilette Fleurs de Cerisier",
    "tamanho": "50 ml",
    "preco": 329.0,
    "descricao": "Fragrância floral e delicada inspirada nas flores de cerejeira. Para um perfume leve, de uso diário.",
    "imagem": "/img/produtos/l-occitane-eau-de-toilette-fleurs-de-cerisier.svg",
    "variacoes": [
      {
        "cor": null,
        "fragrancia": null,
        "cor_hex": null,
        "estoque": 5
      }
    ]
  },
  {
    "categoria": "Perfumaria",
    "marca": "LeBeauty",
    "nome": "Eau de Parfum Costa Amalfitana",
    "tamanho": "50 ml",
    "preco": 179.0,
    "descricao": "Perfume cítrico e solar, inspirado nas tardes de verão na costa italiana. Escolha a sua fragrância.",
    "imagem": "/img/produtos/lebeauty-eau-de-parfum-costa-amalfitana.svg",
    "variacoes": [
      {
        "cor": null,
        "fragrancia": "Limão Siciliano",
        "cor_hex": "#F2DC6B",
        "estoque": 6
      },
      {
        "cor": null,
        "fragrancia": "Bergamota",
        "cor_hex": "#F2B766",
        "estoque": 4
      },
      {
        "cor": null,
        "fragrancia": "Flor de Laranjeira",
        "cor_hex": "#F8E6D8",
        "estoque": 0
      }
    ]
  },
  {
    "categoria": "Perfumaria",
    "marca": "LeBeauty",
    "nome": "Body Splash Verão",
    "tamanho": "200 ml",
    "preco": 79.9,
    "descricao": "Body splash refrescante para o corpo e os cabelos, com notas leves que duram ao longo do dia.",
    "imagem": "/img/produtos/lebeauty-body-splash-verao.svg",
    "variacoes": [
      {
        "cor": null,
        "fragrancia": "Limão Siciliano",
        "cor_hex": "#F2DC6B",
        "estoque": 14
      },
      {
        "cor": null,
        "fragrancia": "Flor de Laranjeira",
        "cor_hex": "#F8E6D8",
        "estoque": 9
      },
      {
        "cor": null,
        "fragrancia": "Figo",
        "cor_hex": "#E8C7D0",
        "estoque": 7
      },
      {
        "cor": null,
        "fragrancia": "Jasmim",
        "cor_hex": "#FFFFFF",
        "estoque": 5
      }
    ]
  },
  {
    "categoria": "Corpo e Banho",
    "marca": "L'Occitane",
    "nome": "Creme para as Mãos Karité 30 ml",
    "tamanho": "30 ml",
    "preco": 59.0,
    "descricao": "Creme de mãos com manteiga de karité, de absorção rápida e toque confortável. Escolha a sua fragrância.",
    "imagem": "/img/produtos/l-occitane-creme-para-as-maos-karite-30-ml.svg",
    "variacoes": [
      {
        "cor": null,
        "fragrancia": "Karité Tradicional",
        "cor_hex": "#F6E7B4",
        "estoque": 15
      },
      {
        "cor": null,
        "fragrancia": "Rosas",
        "cor_hex": "#E8B7C0",
        "estoque": 8
      },
      {
        "cor": null,
        "fragrancia": "Baunilha",
        "cor_hex": "#F3E3C3",
        "estoque": 6
      },
      {
        "cor": null,
        "fragrancia": "Lavanda",
        "cor_hex": "#C9B6E0",
        "estoque": 4
      },
      {
        "cor": null,
        "fragrancia": "Verbena",
        "cor_hex": "#BFD8A8",
        "estoque": 0
      }
    ]
  },
  {
    "categoria": "Corpo e Banho",
    "marca": "L'Occitane",
    "nome": "Creme para as Mãos Karité 150 ml",
    "tamanho": "150 ml",
    "preco": 169.0,
    "descricao": "A versão família do creme de mãos de karité: mais produto para cuidar das mãos todos os dias.",
    "imagem": "/img/produtos/l-occitane-creme-para-as-maos-karite-150-ml.svg",
    "variacoes": [
      {
        "cor": null,
        "fragrancia": null,
        "cor_hex": null,
        "estoque": 7
      }
    ]
  },
  {
    "categoria": "Corpo e Banho",
    "marca": "L'Occitane",
    "nome": "Gel de Banho Verveine",
    "tamanho": "250 ml",
    "preco": 119.0,
    "descricao": "Gel de banho com perfume fresco e cítrico de verbena, que limpa sem ressecar.",
    "imagem": "/img/produtos/l-occitane-gel-de-banho-verveine.svg",
    "variacoes": [
      {
        "cor": null,
        "fragrancia": null,
        "cor_hex": null,
        "estoque": 10
      }
    ]
  },
  {
    "categoria": "Corpo e Banho",
    "marca": "L'Occitane",
    "nome": "Sabonete Extra Suave Karité",
    "tamanho": "100 g",
    "preco": 49.0,
    "descricao": "Sabonete em barra extra suave com karité, que limpa respeitando a hidratação natural da pele.",
    "imagem": "/img/produtos/l-occitane-sabonete-extra-suave-karite.svg",
    "variacoes": [
      {
        "cor": null,
        "fragrancia": "Lavanda",
        "cor_hex": "#C9B6E0",
        "estoque": 12
      },
      {
        "cor": null,
        "fragrancia": "Verbena",
        "cor_hex": "#BFD8A8",
        "estoque": 9
      },
      {
        "cor": null,
        "fragrancia": "Leite de Karité",
        "cor_hex": "#F6EBD8",
        "estoque": 6
      }
    ]
  }
];

module.exports = { categorias, produtos };
