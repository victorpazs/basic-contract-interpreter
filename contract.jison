/* description: Parser de contratos em português com AST */
/* author: Contractor */

/* ============================================
   SEÇÃO LEXER - Análise Léxica
   Define os tokens (palavras-chave, números, strings, etc.)
   ============================================ */
%lex
%%

/* Espaços em branco: são ignorados durante a análise */
\s+                             /* skip whitespace */

/* Comentários de linha única: começam com // e vão até o fim da linha */
\/\/[^\n]*                      /* skip comments */

/* ============================================
   PALAVRAS-CHAVE DA LINGUAGEM
   Tokens reservados que definem a estrutura do contrato
   ============================================ */
"contrato"                      return 'CHAVE_CONTRATO';      /* Palavra-chave para iniciar um contrato */
"parte"                         return 'CHAVE_PARTE';         /* Palavra-chave para definir uma parte do contrato */
"objeto"                        return 'CHAVE_OBJETO';        /* Palavra-chave para definir o objeto do contrato */
"clausula"                      return 'CHAVE_CLAUSULA';      /* Palavra-chave para definir uma cláusula */
"assinatura"                    return 'CHAVE_ASSINATURA';   /* Palavra-chave para definir uma assinatura */
"metadados"                     return 'CHAVE_METADADOS';    /* Permite usar como identificador em cláusulas */
"pagamento"                     return 'CHAVE_PAGAMENTO';    /* Permite usar como identificador em cláusulas */
"entrega"                       return 'CHAVE_ENTREGA';       /* Permite usar como identificador em cláusulas */
"garantia"                      return 'CHAVE_GARANTIA';      /* Permite usar como identificador em cláusulas */
"penalidade"                    return 'CHAVE_PENALIDADE';   /* Permite usar como identificador em cláusulas */
"foro"                          return 'CHAVE_FORO';          /* Permite usar como identificador em cláusulas */

/* ============================================
   TIPOS DE DADOS
   Tokens que representam valores no contrato
   ============================================ */
\"[^\"]*\"                      yytext = yytext.substr(1, yyleng - 2); return 'TIPO_STRING';  /* String: texto entre aspas duplas */
[0-9]{4}\-[0-9]{2}\-[0-9]{2}      return 'TIPO_DATA';      /* Data: formato AAAA-MM-DD */
[0-9]+(\.[0-9]+)?               return 'TIPO_NUMERO';     /* Número: inteiro ou decimal */
[a-zA-Z_À-ÿ][a-zA-Z0-9_À-ÿ\.\-\/]* return 'IDENTIFICADOR'; /* Identificador: nome de variável, parte, cláusula, etc. */

/* ============================================
   SÍMBOLOS ESPECIAIS
   Caracteres que delimitam a estrutura
   ============================================ */
"{"                             return '{';               /* Abre um bloco */
"}"                             return '}';               /* Fecha um bloco */
"="                             return '=';               /* Operador de atribuição */
";"                             return ';';               /* Terminador de atribuição */
<<EOF>>                         return 'FIM_ARQUIVO';      /* Fim do arquivo */

/lex

/* ============================================
   SEÇÃO PARSER - Análise Sintática
   Define as regras gramaticais e constrói a AST
   ============================================ */

/* Define o símbolo inicial da gramática */
%start TextoContrato

/* Precedência para resolver conflitos shift/reduce */
%left '}'

%%

/* ============================================
   REGRA PRINCIPAL
   Ponto de entrada: um contrato completo
   ============================================ */
TextoContrato
    : Contrato
        { return $$ = $1; }  /* Retorna a AST do contrato */
    ;

/* ============================================
   ESTRUTURA DO CONTRATO
   Define como um contrato é composto
   ============================================ */
Contrato
    : CHAVE_CONTRATO IdentificadorOuChave '{' ListaSecoes '}' FIM_ARQUIVO
        { $$ = { type: 'contract', title: $2, sections: $4 || [] }; }  /* Cria nó AST: tipo, título e lista de seções (pode ser vazia) */
    ;

/* ============================================
   LISTA DE SEÇÕES
   Zero ou mais seções (partes, objeto, cláusulas, assinaturas)
   ============================================ */
ListaSecoes
    : /* vazio - lista pode ser vazia */
        { $$ = []; }
    | Secao
        { $$ = [$1]; }  /* Primeira seção: cria array com um elemento */
    | ListaSecoes Secao
        { $$ = $1; $1.push($2); }  /* Seções subsequentes: adiciona ao array existente */
    ;

/* ============================================
   IDENTIFICADOR OU PALAVRA-CHAVE
   Permite que palavras-chave sejam usadas como identificadores
   ============================================ */
IdentificadorOuChave
    : IDENTIFICADOR
        { $$ = $1; }
    | CHAVE_PAGAMENTO
        { $$ = 'pagamento'; }
    | CHAVE_ENTREGA
        { $$ = 'entrega'; }
    | CHAVE_GARANTIA
        { $$ = 'garantia'; }
    | CHAVE_PENALIDADE
        { $$ = 'penalidade'; }
    | CHAVE_FORO
        { $$ = 'foro'; }
    | CHAVE_METADADOS
        { $$ = 'metadados'; }
    ;

/* ============================================
   TIPOS DE SEÇÃO
   Define os diferentes tipos de seções do contrato
   Todas as seções são opcionais e podem ter atributos vazios
   ============================================ */
Secao
    /* Seção de Parte: ex: parte comprador { ... } ou parte comprador */
    : CHAVE_PARTE IdentificadorOuChave '{' ListaAtributos '}'
        { $$ = { type: 'part', id: $2, attributes: $4 || {} }; }  /* Cria nó AST para parte com ID e atributos (pode ser vazio) */
    
    /* Seção de Objeto: ex: objeto { ... } ou objeto */
    | CHAVE_OBJETO '{' ListaAtributos '}'
        { $$ = { type: 'object', attributes: $3 || {} }; }  /* Cria nó AST para objeto (sem ID, atributos podem ser vazios) */
    
    /* Seção de Cláusula: ex: clausula pagamento { ... } ou clausula pagamento */
    /* Permite usar palavras-chave como identificadores: clausula pagamento, clausula entrega, etc. */
    | CHAVE_CLAUSULA IdentificadorOuChave '{' ListaAtributos '}'
        { $$ = { type: 'clause', id: $2, attributes: $4 || {} }; }  /* Cria nó AST para cláusula com ID e atributos (pode ser vazio) */
    
    /* Seção de Assinatura: ex: assinatura comprador { ... } ou assinatura comprador */
    | CHAVE_ASSINATURA IdentificadorOuChave '{' ListaAtributos '}'
        { $$ = { type: 'signature', id: $2, attributes: $4 || {} }; }  /* Cria nó AST para assinatura com ID e atributos (pode ser vazio) */
    ;

/* ============================================
   LISTA DE ATRIBUTOS
   Zero ou mais atributos dentro de uma seção
   ============================================ */
ListaAtributos
    : /* vazio - lista pode ser vazia */
        { $$ = {}; }
    | Atributo
        { $$ = {}; $$[$1[0]] = $1[1]; }  /* Primeiro atributo: cria objeto com chave-valor */
    | ListaAtributos Atributo
        { $$ = $1; $$[$2[0]] = $2[1]; }  /* Atributos subsequentes: adiciona ao objeto existente */
    ;

/* ============================================
   DEFINIÇÃO DE ATRIBUTO
   Formato: identificador = valor;
   ============================================ */
Atributo
    : IDENTIFICADOR '=' Valor ';'
        { $$ = [$1, $3]; }  /* Retorna array [chave, valor] para ser usado em ListaAtributos */
    ;

/* ============================================
   TIPOS DE VALOR
   Define os diferentes tipos de valores que um atributo pode ter
   ============================================ */
Valor
    /* Valor String: texto entre aspas */
    : TIPO_STRING
        { $$ = $1; }  /* Retorna a string sem as aspas */
    
    /* Valor Numérico: número inteiro ou decimal */
    | TIPO_NUMERO
        { $$ = Number($1); }  /* Converte string para número */
    
    /* Valor Data: formato AAAA-MM-DD */
    | TIPO_DATA
        { $$ = $1; }  /* Retorna a data como string */
    
    /* Valor com Unidade: ex: 30 dias */
    | TIPO_NUMERO IdentificadorOuChave
        { $$ = $1 + ' ' + $2; }  /* Concatena número com identificador (ex: "30 dias") */
    
    /* Valor com Unidade Composta: ex: 5 dias úteis */
    | TIPO_NUMERO IdentificadorOuChave IdentificadorOuChave
        { $$ = $1 + ' ' + $2 + ' ' + $3; }  /* Concatena número com dois identificadores (ex: "5 dias úteis") */
    ;

