const bcrypt = require('bcryptjs');
(async()=>{
  const hash = '$2a$12$k9Gph8C62NFQDZVGSjirfedRsdbIXG2Lx6xb48JI1kPgDo9S6cYTu';
  const ok = await bcrypt.compare('ChangeMe123!', hash);
  console.log('match:', ok);
})();
