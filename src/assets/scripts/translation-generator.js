const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');
const { translate } = require('google-translate-api-browser');

class TranslationGenerator {
    constructor(config) {
        this.config = {
            baseDir: config.baseDir || 'src/app',
            i18nDir: config.i18nDir || 'src/assets/i18n',
            languages: config.languages || ['en', 'fr'],
            defaultLang: config.defaultLang || 'en',
            moduleDirs: config.moduleDirs || ['modules', 'components']
        };
        this.translations = {};
        this.config.languages.forEach(lang => {
            this.translations[lang] = {};
        });
    }

    async extractTextFromTemplate(templateContent, componentName) {
        const $ = cheerio.load(templateContent);
        const texts = new Map();
        
        // Process elements with text content
        $('*').each((_, elem) => {
            if (elem.type === 'text' && elem.data.trim()) {
                const text = elem.data.trim();
                if (this.isValidText(text)) {
                    texts.set(this.generateKey(text), text);
                }
            }
        });

        // Process elements with specific attributes
        $('*').each((_, elem) => {
            const attributes = ['placeholder', 'title', 'aria-label', 'alt'];
            attributes.forEach(attr => {
                const value = $(elem).attr(attr);
                if (this.isValidText(value)) {
                    texts.set(`${attr}_${this.generateKey(value)}`, value);
                }
            });
        });

        // Process mat-error contents
        $('mat-error').each((_, elem) => {
            const text = $(elem).text().trim();
            if (this.isValidText(text)) {
                texts.set(`error_${this.generateKey(text)}`, text);
            }
        });

        // Process button contents
        $('button').each((_, elem) => {
            const text = $(elem).text().trim();
            if (this.isValidText(text)) {
                texts.set(`button_${this.generateKey(text)}`, text);
            }
        });

        return {
            [componentName]: Object.fromEntries(texts)
        };
    }

    isValidText(text) {
        return text && 
               typeof text === 'string' && 
               text.trim().length > 0 && 
               !text.startsWith('{{') && 
               !text.includes('{{') &&
               !text.startsWith('{#') &&
               !/^[\d\s+-=*/(){}[\]]+$/.test(text);
    }

    generateKey(text) {
        return text
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, '')
            .replace(/\s+/g, '_')
            .substring(0, 50);
    }

    async translateText(text, targetLang) {
        if (targetLang === this.config.defaultLang) return text;
        try {
            const result = await translate(text, {
                from: this.config.defaultLang,
                to: targetLang
            });
            return result.text;
        } catch (error) {
            console.warn(`Translation failed for "${text}" to ${targetLang}:`, error);
            return text;
        }
    }

    async processComponent(componentPath) {
        const files = fs.readdirSync(componentPath);
        const componentName = path.basename(componentPath);
        const templateFile = files.find(f => f.endsWith('.component.html'));
        
        if (!templateFile) return;

        const templateContent = fs.readFileSync(
            path.join(componentPath, templateFile),
            'utf8'
        );

        const extractedTexts = await this.extractTextFromTemplate(
            templateContent,
            this.formatComponentName(componentName)
        );

        for (const lang of this.config.languages) {
            const componentKey = Object.keys(extractedTexts)[0];
            if (!this.translations[lang][componentKey]) {
                this.translations[lang][componentKey] = {};
            }

            for (const [key, text] of Object.entries(extractedTexts[componentKey])) {
                this.translations[lang][componentKey][key] = 
                    await this.translateText(text, lang);
            }
        }
    }

    formatComponentName(name) {
        return name
            .split('-')
            .map(part => part.charAt(0).toUpperCase() + part.slice(1))
            .join('');
    }

    async scanDirectory(dir) {
        const items = fs.readdirSync(dir);
        
        for (const item of items) {
            const fullPath = path.join(dir, item);
            const stat = fs.statSync(fullPath);

            if (stat.isDirectory()) {
                if (item.includes('.component')) {
                    await this.processComponent(fullPath);
                } else {
                    await this.scanDirectory(fullPath);
                }
            }
        }
    }

    async generateTranslationFiles() {
        for (const moduleDir of this.config.moduleDirs) {
            const fullPath = path.join(this.config.baseDir, moduleDir);
            if (fs.existsSync(fullPath)) {
                await this.scanDirectory(fullPath);
            }
        }

        const i18nDir = path.resolve(this.config.i18nDir);
        if (!fs.existsSync(i18nDir)) {
            fs.mkdirSync(i18nDir, { recursive: true });
        }

        for (const lang of this.config.languages) {
            const filePath = path.join(i18nDir, `${lang}.json`);
            fs.writeFileSync(
                filePath,
                JSON.stringify(this.translations[lang], null, 2)
            );
            console.log(`Generated ${lang}.json`);
        }
    }

    static async watchAndGenerate(config) {
        const generator = new TranslationGenerator(config);
        await generator.generateTranslationFiles();

        const watchDirs = config.moduleDirs.map(dir => 
            path.join(config.baseDir, dir)
        );

        watchDirs.forEach(dir => {
            fs.watch(dir, { recursive: true }, async (eventType, filename) => {
                if (filename && filename.endsWith('.component.html')) {
                    console.log(`Changes detected in ${filename}, regenerating translations...`);
                    await generator.generateTranslationFiles();
                }
            });
        });
    }
}

// Configuration et exécution
const config = {
    baseDir: 'src/app',
    i18nDir: 'src/assets/i18n',
    languages: ['en', 'fr'],
    defaultLang: 'en',
    moduleDirs: ['modules/auth', 'components']
};

// Mode watch si --watch est passé en argument
if (process.argv.includes('--watch')) {
    TranslationGenerator.watchAndGenerate(config);
} else {
    const generator = new TranslationGenerator(config);
    generator.generateTranslationFiles();
}

module.exports = TranslationGenerator;