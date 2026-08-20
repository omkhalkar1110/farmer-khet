const fs = require('fs');
let code = fs.readFileSync('src/components/Dashboard.tsx', 'utf8');

code = code.replace(/\{activeTab === "sandbox" && \`🔬 \$\{getTranslation\(userLang, "advancedTools"\)\}\`\}/, '{activeTab === "sandbox" && `🔬 ${getTranslation(userLang, "advancedTools")}`}\n                    {activeTab === "settings" && `⚙️ Settings`}');

fs.writeFileSync('src/components/Dashboard.tsx', code);
