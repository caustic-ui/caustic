// Re-export the single source of truth for `caustic check` rules from @caustic-ui/catalog.
export {
  CHECK_RULES as rules,
  CHECK_RULE_IDS as ruleIds,
  isCheckRuleId as isRuleId,
  checkRuleById as ruleById,
  checkRuleDocsFor as docsFor,
  type CheckRuleId as RuleId,
  type CheckSeverity as Severity,
} from '@caustic-ui/catalog';
