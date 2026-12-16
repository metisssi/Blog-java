#!/usr/bin/env bash
BASE=http://localhost:8080
N=$RANDOM
U1="drew$N"; U2="anna$N"; PASS="password123"

call() {
  local method=$1 path=$2 token=$3 data=$4
  local args=(-s -o /tmp/resp.json -w "%{http_code}" -X "$method" "$BASE$path" -H "Content-Type: application/json")
  [ -n "$token" ] && args+=(-H "Authorization: Bearer $token")
  [ -n "$data" ] && args+=(-d "$data")
  curl "${args[@]}"
}
check() {
  if [ "$2" = "$3" ]; then echo "OK    $1 ($3)"
  else echo "FAIL  $1: ожидали $2, получили $3"; cat /tmp/resp.json; echo; fi
}
extract() { sed -n "s/.*\"$1\":\"\([^\"]*\)\".*/\1/p" /tmp/resp.json; }
reg()   { echo "{\"username\":\"$1\",\"email\":\"$2\",\"password\":\"$3\"}"; }
login() { echo "{\"username\":\"$1\",\"password\":\"$2\"}"; }

echo "=== Общие ==="
code=$(call GET /ping);                                                       check "GET /ping" 200 $code

echo "=== Регистрация ==="
code=$(call POST /auth/register "" "$(reg $U1 $U1@example.com $PASS)");       check "register новый пользователь" 201 $code
code=$(call POST /auth/register "" "$(reg $U1 $U1@example.com $PASS)");       check "register повторно (имя занято)" 400 $code
code=$(call POST /auth/register "" "$(reg x$N bad-email $PASS)");             check "register неверный email" 400 $code
code=$(call POST /auth/register "" "$(reg y$N y$N@example.com short)");       check "register короткий пароль" 400 $code

echo "=== Вход ==="
code=$(call POST /auth/login "" "$(login $U1 wrongpass)");                    check "login неверный пароль" 401 $code
code=$(call POST /auth/login "" "$(login $U1 $PASS)");                        check "login верный" 200 $code
T1=$(extract token)

echo "=== Защита ==="
code=$(call GET /auth/me);                                                    check "GET /auth/me без токена" 401 $code
code=$(call GET /auth/me "$T1");                                              check "GET /auth/me с токеном" 200 $code
code=$(call POST /posts "" '{"title":"t","content":"c"}');                    check "POST /posts без токена" 401 $code

echo "=== Посты ==="
code=$(call GET /posts);                                                      check "GET /posts без токена (публично)" 200 $code
code=$(call POST /posts "$T1" '{"title":"Мой первый пост","content":"Текст поста"}'); check "POST /posts с токеном" 201 $code
POST_ID=$(extract id)
code=$(call POST /posts "$T1" '{"content":"без заголовка"}');                 check "POST /posts без title" 400 $code
code=$(call GET /posts/$POST_ID);                                             check "GET /posts/{id}" 200 $code
code=$(call GET /posts/00000000-0000-0000-0000-000000000000);                 check "GET /posts/{несуществующий}" 404 $code
code=$(call PUT /posts/$POST_ID "$T1" '{"title":"Изменён","content":"Новый текст"}'); check "PUT свой пост" 200 $code

echo "=== Права доступа (второй пользователь) ==="
code=$(call POST /auth/register "" "$(reg $U2 $U2@example.com $PASS)");       check "register второй пользователь" 201 $code
code=$(call POST /auth/login "" "$(login $U2 $PASS)");                        check "login второй пользователь" 200 $code
T2=$(extract token)
code=$(call PUT /posts/$POST_ID "$T2" '{"title":"Взлом","content":"Чужой пост"}'); check "PUT чужой пост" 403 $code
code=$(call DELETE /posts/$POST_ID "$T2");                                    check "DELETE чужой пост" 403 $code

echo "=== Удаление ==="
code=$(call DELETE /posts/$POST_ID "$T1");                                    check "DELETE свой пост" 204 $code
code=$(call GET /posts/$POST_ID);                                             check "GET удалённого поста" 404 $code

echo "=== Роль ADMIN ==="
code=$(call POST /posts "$T2" '{"title":"Пост Анны","content":"Текст"}');     check "POST пост второго пользователя" 201 $code
ID2=$(extract id)
docker exec blog-db psql -U postgres -d blog -c "update users set role='ADMIN' where username='$U1';" > /dev/null
code=$(call POST /auth/login "" "$(login $U1 $PASS)");                        check "login админа (новый токен)" 200 $code
T1A=$(extract token)
code=$(call GET /auth/me "$T1A");                                             check "GET /auth/me (роль админа)" 200 $code
grep -q ROLE_ADMIN /tmp/resp.json && echo "OK    в ответе есть ROLE_ADMIN" || echo "FAIL  в ответе нет ROLE_ADMIN"
code=$(call DELETE /posts/$ID2 "$T1A");                                       check "ADMIN удаляет чужой пост" 204 $code

echo "=== Готово ==="
