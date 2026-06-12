var CARDHOLDER_LETTERS_ONLY_PATTERN = (function () {
    try {
        return new RegExp('^[\\p{L}\\s]+$', 'u');
    } catch (e) {
        return /^[A-Za-z\u00C0-\u024F\u1E00-\u1EFF\s]+$/;
    }
})();

var CARDHOLDER_STRIP_NON_LETTERS = (function () {
    try {
        return new RegExp('[^\\p{L}\\s]', 'gu');
    } catch (e) {
        return /[^A-Za-z\u00C0-\u024F\u1E00-\u1EFF\s]/g;
    }
})();

export default class StringValidator {
    static isEmpty(value){
        var isEmpty=false;
        if(!value || value.trim().length===0){
            isEmpty=true;
        }
        return isEmpty;
    }

    static sanitizeCardholderName(value) {
        if (value == null || value === '') {
            return '';
        }
        return String(value).replace(CARDHOLDER_STRIP_NON_LETTERS, '');
    }

    /**
     * true si el valor no está vacío y solo contiene letras y espacios
     */
    static isCardholderNameLettersOnly(value) {
        if (StringValidator.isEmpty(value)) {
            return false;
        }
        var trimmed = value.trim();
        if (trimmed.length === 0) {
            return false;
        }
        return CARDHOLDER_LETTERS_ONLY_PATTERN.test(trimmed);
    }
}