import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import StringValidator from "../../validator/StringValidator";
import ErrorDisplayerFieldView from "../displayer/ErrorDisplayerFieldView";
import CardValidator from "../../validator/CardValidator";

export default class CardListFieldView extends ElementBaseBehavior {
    constructor(config) {
        super();
        this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
        if (this.config.paymentForm) {
            this.paymentForm = this.config.paymentForm;
            this.localeService = this.paymentForm.localeService;
        } else {
            throw Error('CardListFieldView constructor requires a paymentForm in config parameter');
        }
        this.cardValidator = new CardValidator({
            accept: this.config.brands
        });

        this.initSelect();
        this.initContainer();
        this.initErrorDisplayer();
        this.bindEvents(this.select);
    }

    initSelect() {
        var me = this,
            element = DOMHelper.querySingleElement(
                this.paymentForm.getEl(),
                this.config.selectors.select
            );
        if (element) {
            element.addEventListener('change', function () {
                me.onChange(element);
            })
            this.select = element;
        } else {
            throw Error('CardListFieldView select is not present');
        }

    }
    initContainer() {
        var element = DOMHelper.querySingleElement(
            this.paymentForm.getEl(),
            this.config.selectors.container
        );
        if (element) {
            this.container = element;
        } else {
            throw Error('CardListFieldView container is not present');
        }
    }
    initErrorDisplayer() {
        this.errorDisplayer = new ErrorDisplayerFieldView({
            paymentForm: this.config.paymentForm,
            errorDisplayer: this.config.selectors.errorDisplayer
        });
    }
    onChange(select) {
        var value = select.options[select.selectedIndex].value;
        this.onChangeValue(select, value);
    }
    onChangeValue(select, newValue) {
        var me = this,
            config = me.config,
            listeners = config.listeners ? config.listeners : {},
            change = listeners.change ? listeners.change : ObjectHelper.emptyFunction;
        change(select, newValue);
    }
    getBrands(value) {
        var result = this.cardValidator.validate_number(value);
        var dataBrands = [];
        if (result.possible_card_type && result.possible_card_type.length > 0) {
            dataBrands = result.possible_card_type;

        } else if (result.card_type && result.card_type.code) {
            dataBrands.push(result.card_type.code);
        }
        return dataBrands;
    }
    setCardList(cardList) {
        this.cardList = cardList;
        DOMHelper.clearElement(this.select);
        var cardListEl = DOMHelper.createElementFromString(`<option value='new-card'>Ingresar nueva tarjeta</option>`);
        DOMHelper.appendNode(this.select, cardListEl[0]);

        for (let card of this.cardList) {
            var optionValue = card.bin + '|' + card.token + (card.lastPan ? '|' + card.lastPan : '') + (card.type ? '|' + card.type : '');
            var cardEl = DOMHelper.createElementFromString(`<option value=${optionValue}>${card.masked}</option>`);
            DOMHelper.appendNode(this.select, cardEl[0]);
        }
    }
    deleteCard(token) {
        this.cardList = this.cardList.filter(item => item.token !== token);

        DOMHelper.clearElement(this.select);
        var cardListEl = DOMHelper.createElementFromString(`<option value='new-card'>Ingresar nueva tarjeta</option>`);
        DOMHelper.appendNode(this.select, cardListEl[0]);

        for (let card of this.cardList) {
            var optionValue = card.bin + '|' + card.token + (card.lastPan ? '|' + card.lastPan : '') + (card.type ? '|' + card.type : '');
            var cardEl = DOMHelper.createElementFromString(`<option value=${optionValue}>${card.masked}</option>`);
            DOMHelper.appendNode(this.select, cardEl[0]);
        }
        this.select.dispatchEvent(new Event('change'));
    }
    validate() {
        DOMHelper.removeClass(this.container, 'invalid-field');
        try {
            var value = this.select.options[this.select.selectedIndex].value;
            if (value == null) {
                throw Error('FORM.INPUTS.VALIDATOR.CARDLIST-EMPTY');
            }
        } catch (error) {
            var errorMessage = this.localeService.getMessage(error.message);
            this.handleValidator(errorMessage);
            this.onValidate(false, errorMessage);
            return false;
        }
        this.onValidate(true);
        return true;
    }
    handleValidator(message) {
        DOMHelper.addClass(this.container, 'invalid-field');
    }
    getRawValue() {
        var me = this,
            select = me.select,
            value = select.options[select.selectedIndex].value,
            rawValue = value;
        return rawValue;
    }
    getBinRawValue() {
        var me = this,
            select = me.select,
            value = select.options[select.selectedIndex].value,
            rawValue = value.split('|')[0];
        return rawValue;
    }
    getTokenRawValue() {
        var me = this,
            select = me.select,
            value = select.options[select.selectedIndex].value,
            rawValue = value.split('|')[1];
        return rawValue;
    }
    getLastPanRawValue() {
        var me = this,
            select = me.select,
            value = select.options[select.selectedIndex].value,
            rawValue = value.split('|')[2] ? value.split('|')[2] : null;
        console.log('getLastPanRawValue', rawValue);
        return rawValue;
    }
    getBrandRawValue() {
        var me = this,
            select = me.select,
            value = select.options[select.selectedIndex].value,
            rawValue = value.split('|')[3] ? value.split('|')[3] : null;
        console.log('getBrandRawValue', rawValue);
        return rawValue;
    }
    getErrorDisplayer() {
        var me = this,
            errorDisplayer = me.errorDisplayer
        return errorDisplayer;
    }
}
const DEFAULT_CONFIG = {
    selectors: {
        select: '[epago-identifier=card-list]',
        container: '[epago-container=field-card-list]',
        errorDisplayer: '[epago-identifier=error-displayer-field-cardlist]'
    }
}