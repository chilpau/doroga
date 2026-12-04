function result(message: string, status: number) {
  return new Response('<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Заявка</title><main><h1>'+message+'</h1><a href="/#contact">К контактам</a></main></html>', {status, headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}});
}
export async function POST(request: Request) {
  const endpoint=process.env.N8N_WEBHOOK_URL;
  if (!endpoint) return result("Отправка недоступна. Напишите на dsk_granit@mail.ru.",503);
  if (request.headers.get("origin") !== new URL(request.url).origin) return result("Запрос отклонён.",403);
  try {
    const data=await request.formData();
    const fields: Record<string,string>={};
    for (const [key,limit] of Object.entries({name:100,contact:180,message:4000})) {
      const value=data.get(key);
      if (typeof value !== "string" || !value.trim() || value.length>limit) return result("Проверьте поля заявки.",400);
      fields[key]=value.trim();
    }
    const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(fields),signal:AbortSignal.timeout(8000),redirect:"error"});
    if (!response.ok) return result("Сервис не подтвердил получение. Свяжитесь с нами по почте.",502);
    return result("Спасибо, мы получили вашу заявку.",200);
  } catch {return result("Не удалось подтвердить отправку. Свяжитесь с нами по почте.",503);}
}
