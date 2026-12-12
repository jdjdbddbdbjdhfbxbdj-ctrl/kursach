// Наполнение базы при сборке на хостинге — только если включён SEED_ON_BUILD=1.
// Так первый деплой на Vercel сам создаёт и заполняет базу (см. DEPLOY.md).
if (process.env.SEED_ON_BUILD === '1') {
  console.log('SEED_ON_BUILD=1: наполняем базу демонстрационными данными...');
  require('./seed.js');
} else {
  console.log('SEED_ON_BUILD не задан — база не трогается (данные сохраняются).');
}
