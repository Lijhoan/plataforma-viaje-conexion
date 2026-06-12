import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import StringValidator from "../../validator/StringValidator";
import ErrorDisplayerFieldView from "../displayer/ErrorDisplayerFieldView";
import CardValidator from "../../validator/CardValidator";

export default class SaveCardFieldView extends ElementBaseBehavior {
    constructor(config) {
        super();
        this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
        if (this.config.paymentForm) {
            this.paymentForm = this.config.paymentForm;
            this.localeService = this.paymentForm.localeService;
        } else {
            throw Error('SaveCardFieldView constructor requires a paymentForm in config parameter');
        }
        this.cardValidator = new CardValidator({
            accept: this.config.brands
        });

        this.initCheck();
        this.initContainer();
        this.initErrorDisplayer();
        this.bindEvents(this.check);
    }

    initCheck() {
        var me = this,
            element = DOMHelper.querySingleElement(
                this.paymentForm.getEl(),
                this.config.selectors.check
            );
        if (element) {
            // element.addEventListener('keyup',function(){
            //     me.onKeyPress(element);
            // })
            element.addEventListener('change', function () {
                me.onChange(element);
            })
            this.check = element;
        } else {
            throw Error('SaveCardFieldView check is not present');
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
            throw Error('SaveCardFieldView container is not present');
        }
    }
    initErrorDisplayer() {
        this.errorDisplayer = new ErrorDisplayerFieldView({
            paymentForm: this.config.paymentForm,
            errorDisplayer: this.config.selectors.errorDisplayer
        });
    }
    onChange(check) {
        var value = check.checked;
        this.onChangeValue(check, value);
    }
    onChangeValue(check, newValue) {
        var me = this,
            config = me.config,
            listeners = config.listeners ? config.listeners : {},
            change = listeners.change ? listeners.change : ObjectHelper.emptyFunction;
        change(check, newValue);
    }
    validate() {
        DOMHelper.removeClass(this.container, 'invalid-field');
        try {
            var value = this.check.checked;
            // if (StringValidator.isEmpty(value)) {
            if (value == null) {
                throw Error('FORM.INPUTS.VALIDATOR.SAVECARD-EMPTY');
            }
            // this.validateDocumentNumber(value);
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
            check = me.check,
            value = check.checked,
        rawValue = value;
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
        check: '[epago-identifier=save-card]',
        container: '[epago-container=field-card-savecard]',
        errorDisplayer: '[epago-identifier=error-displayer-field-savecard]'
    }
}