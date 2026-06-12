export default class UtilHelper {

    static generateUUID() {
        var d = new Date().getTime();//Timestamp
        var d2 = ((typeof performance !== 'undefined') && performance.now && (performance.now() * 1000)) || 0;//Time in microseconds since page-load or 0 if unsupported
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
            var r = Math.random() * 16;//random number between 0 and 16
            if (d > 0) {//Use timestamp until depleted
                r = (d + r) % 16 | 0;
                d = Math.floor(d / 16);
            } else {//Use microseconds since page-load if supported
                r = (d2 + r) % 16 | 0;
                d2 = Math.floor(d2 / 16);
            }
            return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
        });
    }

    static addModeToTransaction(transaction, mode) {
        if(transaction && transaction.order){
            transaction.order.mode = mode ? mode : 'NOT_SET';
        }
    }


    /**
     * Normaliza un ID de método de pago para comparación case-insensitive
     * @param {string} paymentMethodId - El ID del método de pago a normalizar
     * @returns {string} - El ID normalizado en minúsculas
     */
    static normalizePaymentMethodId(paymentMethodId) {
        if (!paymentMethodId || typeof paymentMethodId !== 'string') {
            return '';
        }
        // Convertir a minúsculas y eliminar espacios en los bordes
        let normalized = paymentMethodId.toLowerCase().trim();
        
        // Normalizar acentos y caracteres especiales
        normalized = this.removeAccents(normalized);
        
        // Reemplazar espacios múltiples por un solo espacio
        normalized = normalized.replace(/\s+/g, ' ');
        
        // Reemplazar espacios por guiones
        normalized = normalized.replace(/\s/g, '-');
        
        // Reemplazar múltiples guiones consecutivos por un solo guión
        normalized = normalized.replace(/-+/g, '-');
        
        // Eliminar guiones al inicio y final
        normalized = normalized.replace(/^-+|-+$/g, '');
        
        return normalized;
    }

    /**
     * Elimina acentos y caracteres especiales de un string
     * @param {string} str - El string a normalizar
     * @returns {string} - El string sin acentos
    */
    static removeAccents(str) {
        return str.normalize('NFD')
                  .replace(/[\u0300-\u036f]/g, '') // Elimina diacríticos
                  .replace(/[^a-zA-Z0-9\s\-]/g, ''); // Solo permite letras, números, espacios y guiones
    }

    /**
     * Valida si una tipografía es válida
     * @param {string} typography - La tipografía a validar
     * @returns {boolean} - true si es válida, false en caso contrario
     */
    static isValidTypography(typography) {
        if (!typography || typeof typography !== 'string') {
            return false;
        }
        
        // Limpiar espacios en los bordes
        const trimmed = typography.trim();
        
        // Validar que no esté vacío
        if (trimmed.length === 0) {
            return false;
        }
        
        // Validar que no contenga caracteres peligrosos para CSS
        // Permitir letras, números, espacios, comas, guiones, comillas simples y dobles
        const dangerousChars = /[<>{}[\]\\;]/;
        if (dangerousChars.test(trimmed)) {
            return false;
        }
        
        // Validar longitud máxima razonable (ej: 200 caracteres)
        if (trimmed.length > 200) {
            return false;
        }
        
        return true;
    }

    /**
     * Fuentes del sistema que no requieren carga externa
     */
    static get SYSTEM_FONTS() {
        return [
            'arial', 'helvetica', 'georgia', 'times', 'times new roman', 'courier', 'courier new',
            'verdana', 'tahoma', 'trebuchet ms', 'impact', 'comic sans ms', 'palatino',
            'garamond', 'bookman', 'avant garde', '-apple-system', 'blinkmacsystemfont',
            'segoe ui', 'roboto', 'helvetica neue', 'ubuntu', 'sans-serif', 'serif', 'monospace'
        ];
    }


    static loadGoogleFont(typography) {
        if (!typography || typeof typography !== 'string') {
            return false;
        }
        const trimmed = typography.trim().replace(/^["']|["']$/g, '');
        const normalized = trimmed.toLowerCase();

        if (this.SYSTEM_FONTS.some(sf => normalized.includes(sf))) {
            return true;
        }

        const id = 'epago-font-' + trimmed.replace(/\s+/g, '-').replace(/[^a-zA-Z0-9-]/g, '');
        if (document.getElementById(id)) {
            return true;
        }

        try {
            const familyParam = trimmed.replace(/\s+/g, '+');
            const href = `https://fonts.googleapis.com/css2?family=${familyParam}&display=swap`;
            const link = document.createElement('link');
            link.id = id;
            link.rel = 'stylesheet';
            link.href = href;
            link.setAttribute('epago-identifier', 'typography-font-loader');
            document.head.appendChild(link);
            return true;
        } catch (error) {
            console.warn('⚠️ No se pudo cargar la tipografía desde Google Fonts:', trimmed, error);
            return false;
        }
    }

    /**
     * Sanitiza una tipografía para uso seguro en CSS
     * @param {string} typography - La tipografía a sanitizar
     * @returns {string} - La tipografía sanitizada o null si es inválida
     */
    static sanitizeTypography(typography) {
        if (!this.isValidTypography(typography)) {
            return null;
        }
        
        // Limpiar espacios en los bordes
        let sanitized = typography.trim();
        
        // Escapar comillas dobles si están presentes
        sanitized = sanitized.replace(/"/g, '\\"');
        
        return sanitized;
    }

    /**
     * Aplica una tipografía al elemento payment-wrapper usando CSS variables
     * @param {HTMLElement|string|Document} container - El contenedor, selector del payment-wrapper, o document
     * @param {string} typography - La tipografía a aplicar
     * @returns {boolean} - true si se aplicó correctamente, false en caso contrario
     */
    static applyTypography(container, typography) {
        try {
            // Si no hay tipografía, no hacer nada (usará la por defecto del CSS)
            if (!typography) {
                return false;
            }
            
            // Sanitizar la tipografía
            const sanitized = this.sanitizeTypography(typography);
            if (!sanitized) {
                console.warn('⚠️ Tipografía inválida, se usará la por defecto:', typography);
                return false;
            }

            this.loadGoogleFont(typography.trim().replace(/^["']|["']$/g, ''));
            
            // Obtener el elemento payment-wrapper
            let wrapperElement = null;
            
            if (container === document || container === document.documentElement) {
                // Si es document, aplicar al root para que se herede
                document.documentElement.style.setProperty('--epago-typography', sanitized);
                return true;
            } else if (typeof container === 'string') {
                // Si es un selector string, buscar el wrapper dentro
                const containerEl = document.querySelector(container);
                if (containerEl) {
                    wrapperElement = containerEl.querySelector('[epago-identifier="payment-wrapper"]');
                    if (!wrapperElement) {
                        // Si no hay wrapper, aplicar al contenedor
                        containerEl.style.setProperty('--epago-typography', sanitized);
                        return true;
                    }
                }
            } else if (container && container.querySelector) {
                // Si tiene querySelector, buscar el wrapper dentro
                wrapperElement = container.querySelector('[epago-identifier="payment-wrapper"]');
                if (!wrapperElement && container.setAttribute) {
                    // Si no hay wrapper pero es un elemento, aplicar directamente
                    container.style.setProperty('--epago-typography', sanitized);
                    return true;
                }
            } else if (container && container.setAttribute && container.style) {
                // Si es directamente un elemento HTML
                wrapperElement = container;
            }
            
            if (wrapperElement) {
                // Aplicar la variable CSS al wrapper
                wrapperElement.style.setProperty('--epago-typography', sanitized);
                return true;
            }
            
            // Fallback: aplicar al document root
            document.documentElement.style.setProperty('--epago-typography', sanitized);
            return true;
        } catch (error) {
            console.error('❌ Error aplicando tipografía:', error);
            return false;
        }
    }
}