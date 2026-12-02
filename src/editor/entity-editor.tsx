import './entity-editor.css';

import { Entity} from "cesium";

import { FeatureEditor } from "./feature-editor";
import { DescriptionFld } from "./fields/description-fld";

import { polygonMetaData } from "./meta/polygon-meta";
import { billboardMetaData } from "./meta/billboard-meta";
import { EntityData } from './fields/entity-data';
import { useCallback, useState } from 'preact/hooks';
import { InputField } from './fields/input-fld';
import { PositionEditor } from './position-editor';
import { labelMetadata } from './meta/label-meta';
import { polylineMetaData } from './meta/polyline-meta';
import { EntityLabel } from './entity-label';
import { EditMultipointGeometry } from './multipoint-geometry';
import { modelMetaData } from './meta/model-meta';
import { tilesetMetaData } from './meta/tileset-meta';
import { OrientationEditor } from './orientation-editor';
import { TransformControls } from './transform-controls';
import { Section } from '../misc/elements/section';
import { Subsection } from '../misc/elements/subsection';
import { PropertyMeta } from './meta/meta';
import { makeChangesSnapshot, StyleChanges, trackChange } from '../geometry-editor/changes-tracker';
import { pathMetaData } from './meta/path-meta';
import { pointMetaData } from './meta/point-meta';
import { displayTilesetUri } from '../czml-ext/model-name';
import { getResourceByPath } from '../czml-ext/writers/field-image-writer';

export type EntityEditorProps = {
    entity: Entity | null;
    onChange?: (entity: Entity, propertyPath?: string, value?: any) => void;
    onStyleCopy?: (style: StyleChanges) => void;
}
export function EntytyEditor({entity, onChange, onStyleCopy}: EntityEditorProps) {

    const [showData, setShowData] = useState<boolean>(false);
    const [_name, forceNameUpdate] = useState<string | undefined>(entity?.name);
    const [transformTick, setTransformTick] = useState<number>(0);

    const handleTransformChange = useCallback(() => {
        setTransformTick(tick => tick + 1);
    }, [setTransformTick]);

    const handleNameInput = useCallback((value: string) => {
        if (entity) {
            entity.name = value;
            onChange && onChange(entity);
            forceNameUpdate(value);
        }
    }, [entity, onChange, forceNameUpdate]);

    const handleEntityChange = useCallback((val: any, feature?: string, property?: PropertyMeta) => {
        entity && trackChange(entity, `${feature}.${property?.name}`, val);
    }, [entity]);

    const handleStyleCopy = useCallback(() => {
        onStyleCopy && onStyleCopy(makeChangesSnapshot());
    }, [onStyleCopy]);

    const billboard = entity?.billboard;
    const showLabel = entity?.label && 
        entity?.label?.show?.getValue() !== false;

    const path = entity?.path;
    const point = entity?.point;
    const model = entity?.model;
    const tileset = entity?.tileset;
    
    const polyline = entity?.polyline;
    const polygon = entity?.polygon;

    const isMultiPoint = polygon || polyline ;

    const applicableMeta = [
        billboard && billboardMetaData,
        polyline && polylineMetaData,
        polygon && polygonMetaData, 
        model && modelMetaData,
        tileset && tilesetMetaData,
        point && pointMetaData,
        path && pathMetaData,
        showLabel && labelMetadata
    ].filter(m => !!m);

    if (!entity) {
        return null;
    }
    return (
        <Section id={'entity-editor'} header={'Selected Entity'} >
            <Subsection key={entity.id + '.subsection-common'}>
                <h4>Entity name</h4>

                <InputField label={'Name'} key={`${entity.id}.name`} value={entity.name} 
                    onChange={handleNameInput} />

                {(model || tileset) && <TransformControls key={`${entity.id}.transform`}
                    entity={entity} onChange={handleTransformChange} />}

                {tileset && <div>
                    <div>{ displayTilesetUri(getResourceByPath(entity, ['tileset', 'uri']) ?? '') }</div>
                    <button>Replace</button>
                </div>}
                
                <PositionEditor key={`${entity.id}.position.${transformTick}`} entity={entity} />

                {isMultiPoint && <EditMultipointGeometry entity={entity} onChange={onChange} />}

                <OrientationEditor key={`${entity.id}.orientation.${transformTick}`} entity={entity} onChange={onChange} />

                <EntityLabel key={`${entity.id}.label`} entity={entity} onChange={handleTransformChange} />
                
                <DescriptionFld entity={entity} />
                
                <EntityData entity={entity} {...{showData, setShowData}} />
            </Subsection>

            <Subsection key={entity.id + '.subsection-styling'}>
                <h4>Styling properties</h4>
                <button onClick={handleStyleCopy}>Copy styles</button>
                <FeatureEditor key={`${entity.id}.feature.${transformTick}`} entity={entity} 
                    metadata={applicableMeta} onChange={handleEntityChange}/>
            </Subsection>

        </Section>
    );
}
