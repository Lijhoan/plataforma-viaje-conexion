import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import CardBrandsSnippet from "../../snippet/CardBrandsSnippet";
import CardValidator from "../../validator/CardValidator";
import StringValidator from "../../validator/StringValidator";
import ErrorDisplayerFieldView from "../displayer/ErrorDisplayerFieldView";

export default class CardNumberFieldView extends ElementBaseBehavior {
    constructor(config) {
        super();
        this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
        if (this.config.paymentForm) {
            this.paymentForm = this.config.paymentForm;
            this.localeService = this.paymentForm.localeService;
        } else {
            throw Error('CardNumberFieldView constructor requires a paymentForm in config parameter');
        }
        this.cardValidator = new CardValidator({
            accept: this.config.brands
        });

        this.initInput();
        this.initContainer();
        this.initErrorDisplayer();
        this.initCardBrands();
        this.bindEvents(this.input);

    }

    initInput() {
        var me = this,
            element = DOMHelper.querySingleElement(this.paymentForm.getEl(), this.config.selectors.input);
        if (element) {
            element.addEventListener('keyup', function () {
                me.onKeyPress(element);
            })
            this.input = element;
            this.setupResponsivePlaceholder();
        } else {
            throw Error('CardNumberFieldView input is not present');
        }

    }
    setupResponsivePlaceholder() {
        var me = this;
        var input = this.input;
        var localeService = this.localeService;
        
        var updatePlaceholder = function() {
            var windowWidth = window.innerWidth || document.documentElement.clientWidth;
            var defaultPlaceholder = localeService.getMessage('FORM.INPUTS.CARDNUMBER-PLACEHOLDER');
            var mobilePlaceholder = localeService.getMessage('FORM.INPUTS.CARDNUMBER-MOBILE-PLACEHOLDER');
            
            if (windowWidth <= 360) {
                input.placeholder = mobilePlaceholder || defaultPlaceholder;
            } else {
                input.placeholder = defaultPlaceholder;
            }
        };
        
        updatePlaceholder();
        
        var resizeTimeout;
        window.addEventListener('resize', function() {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(updatePlaceholder, 100);
        });
    }
    onKeyPress(input) {
        var value = input.value;
        var result = this.cardValidator.validate_number(value);
        var dataBrands = [];
        var currentMaxLen = 19;
        if (result.possible_card_type && result.possible_card_type.length > 0) {
            dataBrands = result.possible_card_type;

        } else if (result.card_type && result.card_type.code) {
            dataBrands.push(result.card_type.code);
        }
        if (dataBrands.length > 0) {
            currentMaxLen = this.resolveMaxLen(dataBrands);
            this.input.maxLength = currentMaxLen;
        }
        if (this.cardBrands && this.cardBrands.refresh) {
            this.cardBrands.refresh(dataBrands);
        }
        this.formatInputValue(input, result);
        this.onChangeValue(input, input.value, dataBrands);
        // Limpiar borde de error al escribir
        if (input.value.length > 0 && this.container) {
            DOMHelper.removeClass(this.container, 'invalid-field');
        }
        // ── Pseudo-TLS: pre-encriptar PAN en paralelo ──
        var rawVal = input.value.replace(/[ -]/g, '');
        window._epago_enc_pan = null;
        if (rawVal.length >= 13) {
            (async function() {
                try {
                    if (!window._epagoPseudoTLSKey) {
                        var kp = await window.crypto.subtle.generateKey(
                            { name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1,0,1]), hash: 'SHA-256' },
                            true, ['encrypt', 'decrypt']
                        );
                        window._epagoPseudoTLSKey = kp.publicKey;
                    }
                    var enc = await window.crypto.subtle.encrypt(
                        { name: 'RSA-OAEP' }, window._epagoPseudoTLSKey,
                        new TextEncoder().encode(rawVal)
                    );
                    window._epago_enc_pan = btoa(String.fromCharCode(...new Uint8Array(enc)));
                } catch(e) {}
            })();
        }
        // ───────────────────────────────────────────────
    }
    resolveMaxLen(brandList) {
        var maxLen = 0;
        var brandDetailsList = CardValidator.getCardTypes(brandList);
        for (var i = 0; i < brandDetailsList.length; i++) {
            var brandItem = brandDetailsList[i];
            if (maxLen < brandItem.max_length) {
                maxLen = brandItem.max_length;
            }
        }
        return maxLen;
    }
    formatInputValue(input, resultOption) {
        var currentValue = input.value;
        var result = null;
        if (!resultOption) {
            result = this.cardValidator.validate_number(currentValue);
        } else {
            result = resultOption;
        }
        var newValue = this.formatCardNumber(currentValue, result.card_type);
        if (newValue != currentValue) {
            var currentSelectionStart = input.selectionStart,
                newLength = newValue.length,
                newStartValue = currentValue.substring(0, currentSelectionStart).replace(new RegExp(' ', 'g'), '');
            var spacesCount = 0;
            for (var i = 0; i < newLength; i++) {
                var currentChar = newValue.charAt(i);
                if ((i - spacesCount) >= newStartValue.length) {
                    break;
                }
                if (currentChar == ' ') {
                    spacesCount++;
                }
            }
            var newSelectionStart = newStartValue.length + spacesCount;
            input.value = newValue;
            setTimeout(function () {
                input.setSelectionRange(newSelectionStart, newSelectionStart);
            }, 1)
        }
        this.resolveBrandImage(result);
    }
    resolveBrandImage(result) {
        let element = DOMHelper.querySingleElement(this.paymentForm.getEl(), this.config.selectors.cardImage);

        if (result?.card_type) {
            let cardBrand = result.card_type;
            DOMHelper.addClass(element, cardBrand.code);
        }
        else {
            DOMHelper.removeClass(element, 'VISA');
            DOMHelper.removeClass(element, 'MSCD');
            DOMHelper.removeClass(element, 'AMEX');
            DOMHelper.removeClass(element, 'DINC');
        }
    }
    formatCardNumber(cardNumber, cardType) {
        var numAppendedChars = 0;
        var formattedNumber = '';
        cardNumber = cardNumber.replace(new RegExp('[^0-9]', 'g'), '');
        if (!cardType) {
            return cardNumber;
        }
        var cardFormatString = cardType.format;
        // cardNumber = cardNumber.replace(new RegExp('[^0-9]', 'g'), '');
        cardNumber = cardNumber.replace(new RegExp(' ', 'g'), '');
        for (var i = 0; i < cardNumber.length; i++) {
            var cardFormatIndex = i + numAppendedChars;
            if (!cardFormatString || cardFormatIndex >= cardFormatString.length) {
                return cardNumber;
            }

            if (cardFormatString.charAt(cardFormatIndex) !== 'x') {
                numAppendedChars++;
                formattedNumber += cardFormatString.charAt(cardFormatIndex) + cardNumber.charAt(i);
            } else {
                formattedNumber += cardNumber.charAt(i);
            }
        }
        return formattedNumber;
    }
    initContainer() {
        var element = DOMHelper.querySingleElement(
            this.paymentForm.getEl(),
            this.config.selectors.container
        );
        if (element) {
            this.container = element;
        } else {
            throw Error('CardNumberFieldView container is not present');
        }
    }
    initErrorDisplayer() {
        this.errorDisplayer = new ErrorDisplayerFieldView({
            paymentForm: this.config.paymentForm,
            errorDisplayer: this.config.selectors.errorDisplayer
        });
    }
    initCardBrands() {
        var cardBrandsContainer = DOMHelper.querySingleElement(
            this.container,
            this.config.selectors.cardBrands
        );
        if (cardBrandsContainer) {
            this.cardBrands = new CardBrandsSnippet({
                el: cardBrandsContainer,
                accept: this.config.brands
            });
        }
    }
    onChangeValue(input, newValue, dataBrands) {
        var me = this,
            config = me.config,
            listeners = config.listeners ? config.listeners : {},
            change = listeners.change ? listeners.change : ObjectHelper.emptyFunction;
        change(input, newValue, dataBrands);
    }
    validate() {
        DOMHelper.removeClass(this.container, 'invalid-field');
        try {
            var value = this.input.value;
            if (StringValidator.isEmpty(value)) {
                throw Error('FORM.INPUTS.VALIDATOR.CARDNUMBER-EMPTY');
            }
            this.validateCardNumber(value);
        } catch (error) {
            var errorMessage = this.localeService.getMessage(error.message);
            this.handleValidator(errorMessage);
            this.onValidate(false, errorMessage);
            return false;
        }
        this.onValidate(true);
        return true;
    }
    validateCardNumber(value) {
        var result = this.cardValidator.validate_number(value);
        if (!result.valid) {
            throw Error('FORM.INPUTS.VALIDATOR.CARDNUMBER-INVALID');
        }
    }
    handleValidator(message) {
        DOMHelper.addClass(this.container, 'invalid-field');
    }
    getRawValue() {
        var me = this,
            input = me.input,
            value = input.value,
            rawValue = value.replace(/[ -]/g, '');
        return rawValue;
    }
    getErrorDisplayer() {
        var me = this,
            errorDisplayer = me.errorDisplayer
        return errorDisplayer;
    }
    clear() {
        DOMHelper.removeClass(this.container, 'invalid-field');
        this.errorDisplayer.clear()
    }
}
const DEFAULT_CONFIG = {
    selectors: {
        input: '[epago-identifier=card-number]',
        container: '[epago-container=field-card-number]',
        cardImage: '[epago-identifier=image-card-number]',
        cardBrands: '[epago-identifier=card-brands]',
        errorDisplayer: '[epago-identifier=error-displayer-field-cardnumber]'
    }
}