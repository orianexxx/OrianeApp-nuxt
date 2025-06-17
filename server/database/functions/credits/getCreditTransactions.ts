export default `
  SELECT 
    ct.*,
    tt.id as transaction_type_id,
    tt.name as transaction_type_name,
    tt.description as transaction_type_description
  FROM credit_transactions ct
  LEFT JOIN transaction_types tt ON ct.transaction_type_id = tt.id
  WHERE ct.organization_id = $1
  ORDER BY ct.created_at DESC
  LIMIT $2 OFFSET $3
`.trim();
