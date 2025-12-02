/* Parser de contratos em português */

%lex
%%

\s+                             /* ignora espaços */
\/\/[^\n]*                      /* ignora comentários */

"contrato"                      return 'CHAVE_CONTRATO';
"parte"                         return 'CHAVE_PARTE';
"objeto"                        return 'CHAVE_OBJETO';
"clausula"                      return 'CHAVE_CLAUSULA';
"assinatura"                    return 'CHAVE_ASSINATURA';
"metadados"                     return 'CHAVE_METADADOS';
"pagamento"                     return 'CHAVE_PAGAMENTO';
"entrega"                       return 'CHAVE_ENTREGA';
"garantia"                      return 'CHAVE_GARANTIA';
"penalidade"                    return 'CHAVE_PENALIDADE';
"foro"                          return 'CHAVE_FORO';

\"[^\"]*\"                      yytext = yytext.substr(1, yyleng - 2); return 'TIPO_STRING';
[0-9]{4}\-[0-9]{2}\-[0-9]{2}      return 'TIPO_DATA';
[0-9]+(\.[0-9]+)?               return 'TIPO_NUMERO';
[a-zA-Z_À-ÿ][a-zA-Z0-9_À-ÿ\.\-\/]* return 'IDENTIFICADOR';

"{"                             return '{';
"}"                             return '}';
"="                             return '=';
";"                             return ';';
<<EOF>>                         return 'FIM_ARQUIVO';

/lex

%start TextoContrato
%left '}'

%%

TextoContrato
    : Contrato
        { return $$ = $1; }
    ;

Contrato
    : CHAVE_CONTRATO IdentificadorOuChave '{' ListaSecoes '}' FIM_ARQUIVO
        { $$ = { type: 'contract', title: $2, sections: $4 || [] }; }
    ;

ListaSecoes
    : 
        { $$ = []; }
    | Secao
        { $$ = [$1]; }
    | ListaSecoes Secao
        { $$ = $1; $1.push($2); }
    ;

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

Secao
    : CHAVE_PARTE IdentificadorOuChave '{' ListaAtributos '}'
        { $$ = { type: 'part', id: $2, attributes: $4 || {} }; }
    | CHAVE_OBJETO '{' ListaAtributos '}'
        { $$ = { type: 'object', attributes: $3 || {} }; }
    | CHAVE_CLAUSULA IdentificadorOuChave '{' ListaAtributos '}'
        { $$ = { type: 'clause', id: $2, attributes: $4 || {} }; }
    | CHAVE_ASSINATURA IdentificadorOuChave '{' ListaAtributos '}'
        { $$ = { type: 'signature', id: $2, attributes: $4 || {} }; }
    ;

ListaAtributos
    : 
        { $$ = {}; }
    | Atributo
        { $$ = {}; $$[$1[0]] = $1[1]; }
    | ListaAtributos Atributo
        { $$ = $1; $$[$2[0]] = $2[1]; }
    ;

Atributo
    : IDENTIFICADOR '=' Valor ';'
        { $$ = [$1, $3]; }
    ;

Valor
    : TIPO_STRING
        { $$ = $1; }
    | TIPO_NUMERO
        { $$ = Number($1); }
    | TIPO_DATA
        { $$ = $1; }
    | TIPO_NUMERO IdentificadorOuChave
        { $$ = $1 + ' ' + $2; }
    | TIPO_NUMERO IdentificadorOuChave IdentificadorOuChave
        { $$ = $1 + ' ' + $2 + ' ' + $3; }
    ;

