export default `
  SELECT 
  COUNT(*) as count 
  FROM credit_transactions 
  WHERE organization_id = $1
`.trim();
