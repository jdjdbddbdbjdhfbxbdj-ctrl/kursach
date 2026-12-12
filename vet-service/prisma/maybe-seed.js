if (process.env.SEED_ON_BUILD === '1') {
  console.log('SEED_ON_BUILD=1: наполняем базу демонстрационными данными...');
  require('./seed.js');
} else {
  console.log('SEED_ON_BUILD не задан — база не трогается (данные сохраняются).');
}
