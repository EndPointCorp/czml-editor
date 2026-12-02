import { BoundingSphere, ConstantPositionProperty, ConstantProperty, Entity, LabelGraphics } from "cesium";
import { LabledSwitch } from "../misc/elements/labled-switch"
import { useCallback, useState } from "preact/hooks";

type EntityLabelProps = {
    entity: Entity;
    onChange?: (entity: Entity) => void;
}

export function EntityLabel({entity, onChange}: EntityLabelProps) {
    const [, forceUpdate] = useState(0);
    const showLabelChecked = !!entity?.label && entity.label.show?.getValue() !== false;

    const createLabel = useCallback(() => {
        if (!entity) {
            return;
        }

        if (!entity.position && entity.polygon) {
            const center = BoundingSphere.fromPoints(entity.polygon.hierarchy?.getValue()?.positions).center;
            entity.position = new ConstantPositionProperty(center);
        }

        if (!entity.position && entity.polyline) {
            const center = entity.polyline.positions?.getValue()[0];
            entity.position = new ConstantPositionProperty(center);
        }

        entity.label = new LabelGraphics({
            show: true,
            text: entity.name
        });

        onChange && onChange(entity);
        forceUpdate(tick => tick + 1);
    }, [entity, onChange]);

    const handleShowLabelSwitch = useCallback((show: boolean) => {
        if (!entity?.label) {
            return;
        }

        const prop = entity.label.show;

        if (prop && prop.isConstant) {
            (prop as ConstantProperty).setValue(show);
        }
        else {
            entity.label.show = new ConstantProperty(show);
        }

        onChange && onChange(entity);
        forceUpdate(tick => tick + 1);
    }, [entity, onChange]);


    return <div class={'entity-label'}>
        <h4>Label</h4>
        {entity.label
            ? <LabledSwitch label={'Show label'} checked={showLabelChecked} onChange={handleShowLabelSwitch} />
            : <button class={'size-s'} onClick={createLabel}>Create label</button>}
    </div>
}
