import { watch } from 'fs';
import { TranslationGenerator } from '../../../assets/scripts/translation-generator';

const watcher = watch('./src/app', { recursive: true }, async (eventType, filename) => {
    if (filename.endsWith('.html')) {
        const generator = new TranslationGenerator({
            baseDir: 'src/app',
            i18nDir: 'src/assets/i18n',
            languages: ['en', 'fr'],
            defaultLang: 'en',
            moduleDirs: ['modules', 'components']
        });
        await generator.generateTranslationFiles();
    }
});

process.on('SIGINT', () => {
    watcher.close();
    process.exit();
});